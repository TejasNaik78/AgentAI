package com.solaraith.backend.service;

import java.util.function.Supplier;

import com.solaraith.backend.entity.WorkflowTask;

/** Associates provider calls made during one stage with its persisted task. */
final class GenerationTaskContext {
    private static final ThreadLocal<WorkflowTask> CURRENT = new ThreadLocal<>();

    private GenerationTaskContext() {}

    static WorkflowTask current() { return CURRENT.get(); }

    static <T> T withTask(WorkflowTask task, Supplier<T> action) {
        WorkflowTask previous = CURRENT.get();
        CURRENT.set(task);
        try {
            return action.get();
        } finally {
            if (previous == null) CURRENT.remove();
            else CURRENT.set(previous);
        }
    }
}
