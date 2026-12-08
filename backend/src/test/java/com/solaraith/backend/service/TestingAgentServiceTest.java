package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.LogLevel;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.User;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AgentLogRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TestingAgentServiceTest {

    private static final String REQUIREMENTS =
            "Requirement analysis output:\nFunctional requirements.";
    private static final String ARCHITECTURE =
            "Architecture proposal output:\nREST architecture.";
    private static final String FRONTEND =
            "Frontend implementation specification output:\nDashboard UI.";
    private static final String BACKEND =
            "Backend implementation plan output:\nProject APIs.";
    private static final String DATABASE =
            "Database design plan output:\nProject tables.";

    @Mock
    private AiService aiService;
    @Mock
    private AgentLogRepository agentLogRepository;
    @Mock
    private WorkflowTaskRepository workflowTaskRepository;

    private WorkflowRun workflowRun;
    private WorkflowTask testingTask;
    private final WorkflowTask[] prerequisiteTasks = new WorkflowTask[5];

    @BeforeEach
    void setUp() {
        Project project = new Project(
                "Solaraith",
                "Users manage software projects and run AI workflows.",
                new User()
        );
        workflowRun = new WorkflowRun(project);
        workflowRun.setId(UUID.randomUUID());
        prerequisiteTasks[0] = task(TaskStage.REQUIREMENT);
        prerequisiteTasks[1] = task(TaskStage.ARCHITECTURE);
        prerequisiteTasks[2] = task(TaskStage.FRONTEND);
        prerequisiteTasks[3] = task(TaskStage.BACKEND);
        prerequisiteTasks[4] = task(TaskStage.DATABASE);
        testingTask = task(TaskStage.TESTING);
        testingTask.setStatus(TaskStatus.RUNNING);
    }

    @Test
    void validInputUsesAllContextRequestsSectionsAndPersistsInfo() {
        stubAllOutputs();
        when(aiService.generate(any(), eq(GenerationCapability.TESTING))).thenReturn("A testing strategy");

        assertEquals("A testing strategy", service().execute(testingTask));

        ArgumentCaptor<String> prompt = ArgumentCaptor.forClass(String.class);
        verify(aiService).generate(prompt.capture(), eq(GenerationCapability.TESTING));
        String value = prompt.getValue();
        assertTrue(value.contains(
                "Users manage software projects and run AI workflows."
        ));
        assertTrue(value.contains("Functional requirements."));
        assertTrue(value.contains("REST architecture."));
        assertTrue(value.contains("Dashboard UI."));
        assertTrue(value.contains("Project APIs."));
        assertTrue(value.contains("Project tables."));
        List<String> sections = List.of(
                "1. Testing Strategy / Overall Approach",
                "2. Unit Testing Strategy",
                "3. Integration Testing Strategy",
                "4. API / Backend Testing",
                "5. Frontend Testing",
                "6. Database Testing",
                "7. Authentication / Authorization Testing",
                "8. Validation and Error-Handling Tests",
                "9. Workflow / Agent Execution Testing",
                "10. Positive Test Scenarios",
                "11. Negative Test Scenarios",
                "12. Edge Cases",
                "13. Regression Testing",
                "14. Performance / Load Testing Considerations",
                "15. Security Testing Considerations",
                "16. Test Data Strategy",
                "17. Test Environment Requirements",
                "18. Automation / CI Testing Strategy",
                "19. Acceptance / Release Criteria",
                "20. Assumptions / Open Questions"
        );
        sections.forEach(section -> assertTrue(value.contains(section)));

        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.INFO, log.getValue().getLevel());
        assertEquals(testingTask, log.getValue().getWorkflowTask());
    }

    @Test
    void blankProjectContextIsRejected() {
        testingTask.getWorkflowRun().getProject().setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(testingTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.TESTING));
    }

    @Test
    void missingEachPrerequisiteIsRejectedWithoutCallingAi() {
        TaskStage[] stages = {
                TaskStage.REQUIREMENT,
                TaskStage.ARCHITECTURE,
                TaskStage.FRONTEND,
                TaskStage.BACKEND,
                TaskStage.DATABASE
        };
        for (TaskStage missing : stages) {
            stubOutputsThrough(missing);
            when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                    workflowRun.getId(), missing
            )).thenReturn(Optional.empty());

            assertThrows(
                    IllegalArgumentException.class,
                    () -> service().execute(testingTask)
            );
            verify(aiService, never()).generate(any(), eq(GenerationCapability.TESTING));
        }
    }

    @Test
    void blankEachPrerequisiteOutputIsRejected() {
        stubAllOutputs();
        TaskStage[] stages = {
                TaskStage.REQUIREMENT,
                TaskStage.ARCHITECTURE,
                TaskStage.FRONTEND,
                TaskStage.BACKEND,
                TaskStage.DATABASE
        };
        for (int index = 0; index < stages.length; index++) {
            TaskStage stage = stages[index];
            WorkflowTask source = prerequisiteTasks[index];
            when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                    source.getId()
            )).thenReturn(List.of(new AgentLog(
                    null, source, LogLevel.INFO, prefix(stage) + " "
            )));

            assertThrows(
                    IllegalArgumentException.class,
                    () -> service().execute(testingTask)
            );
            verify(aiService, never()).generate(any(), eq(GenerationCapability.TESTING));
            if (index < stages.length - 1) {
                stubOutput(source, stage, output(stage));
            }
        }
    }

    @Test
    void blankAiOutputIsRejectedAndLogged() {
        stubAllOutputs();
        when(aiService.generate(any(), eq(GenerationCapability.TESTING))).thenReturn(" ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(testingTask)
        );
        verifyErrorLog();
    }

    @Test
    void aiFailureIsLoggedAndPropagated() {
        stubAllOutputs();
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.TESTING))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(testingTask)
                )
        );
        verifyErrorLog();
    }

    @Test
    void invalidTaskStateIsRejected() {
        testingTask.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(testingTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.TESTING));
    }

    private void stubAllOutputs() {
        for (int index = 0; index < prerequisiteTasks.length; index++) {
            TaskStage stage = TaskStage.values()[index];
            stubOutput(prerequisiteTasks[index], stage, output(stage));
        }
    }

    private void stubOutputsThrough(TaskStage missing) {
        TaskStage[] stages = {
                TaskStage.REQUIREMENT,
                TaskStage.ARCHITECTURE,
                TaskStage.FRONTEND,
                TaskStage.BACKEND,
                TaskStage.DATABASE
        };
        for (int index = 0; index < stages.length; index++) {
            if (stages[index].ordinal() < missing.ordinal()) {
                stubOutput(
                        prerequisiteTasks[index],
                        stages[index],
                        output(stages[index])
                );
            }
        }
    }

    private void stubOutput(
            WorkflowTask source,
            TaskStage stage,
            String message
    ) {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                eq(workflowRun.getId()), eq(stage)
        )).thenReturn(Optional.of(source));
        when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                source.getId()
        )).thenReturn(List.of(new AgentLog(
                null, source, LogLevel.INFO, message
        )));
    }

    private String output(TaskStage stage) {
        return switch (stage) {
            case REQUIREMENT -> REQUIREMENTS;
            case ARCHITECTURE -> ARCHITECTURE;
            case FRONTEND -> FRONTEND;
            case BACKEND -> BACKEND;
            case DATABASE -> DATABASE;
            default -> throw new IllegalArgumentException(
                    "Unexpected prerequisite stage"
            );
        };
    }

    private String prefix(TaskStage stage) {
        return output(stage).substring(
                0, output(stage).indexOf('\n') + 1
        );
    }

    private void verifyErrorLog() {
        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.ERROR, log.getValue().getLevel());
        assertEquals(testingTask, log.getValue().getWorkflowTask());
    }

    private WorkflowTask task(TaskStage stage) {
        WorkflowTask task = new WorkflowTask(workflowRun, stage);
        task.setId(UUID.randomUUID());
        task.setStatus(TaskStatus.COMPLETED);
        return task;
    }

    private TestingAgentService service() {
        return new TestingAgentService(
                aiService,
                agentLogRepository,
                workflowTaskRepository
        );
    }
}
