package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class FrontendTemplateGeneratorTest {
    private final FrontendTemplateGenerator generator = new FrontendTemplateGenerator(new ObjectMapper());

    @Test
    void rendersAResponsiveAppThatUsesAnOperationFromTheSuppliedApi() {
        String api = """
                export async function listStudents(options: ApiRequestOptions = {}) { return request('/students', options); }
                export async function deleteStudent(id: number, options: ApiRequestOptions = {}) { return request(`/students/${id}`, options); }
                """;

        String app = generator.app("Student Desk", "Manage student records", """
                {"title":"Student Desk","subtitle":"Manage student records","navigation":["Overview","Students"],
                "features":["Find students","Review enrollment"],"theme":{"accent":"#6757e8"}}
                """, api);

        assertTrue(app.contains("import * as api from \"./api\""));
        assertTrue(app.contains("const readOperation: string | null = \"listStudents\""));
        assertTrue(app.contains("Student Desk"));
        assertTrue(app.contains("useState"));
        assertFalse(app.contains("removeFromCart"));
        assertFalse(app.contains("import { getEvents }"));
    }

    @Test
    void fallsBackToSafeDefaultUiWhenThePlannerOutputIsNotJson() {
        String app = generator.app("Local Workspace", "Track local work", "A short UI plan", "export async function getItems() {}");

        assertTrue(app.contains("Local Workspace"));
        assertTrue(app.contains("const readOperation: string | null = \"getItems\""));
        assertTrue(app.contains("import * as api from \"./api\""));
    }

    @Test
    void suppliesResponsiveStylesWithoutExternalFontsOrStyleTags() {
        String css = generator.styles();

        assertTrue(css.contains("@media(max-width:760px)"));
        assertFalse(css.contains("@import"));
        assertFalse(css.contains("<style"));
    }
}
