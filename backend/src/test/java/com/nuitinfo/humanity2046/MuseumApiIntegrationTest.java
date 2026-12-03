package com.nuitinfo.humanity2046;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class MuseumApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicMuseumEndpointsReturnSeededContent() throws Exception {
        mockMvc.perform(get("/api/exhibitions"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(8));

        mockMvc.perform(get("/api/inventions"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(24));

        mockMvc.perform(get("/api/timeline"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].year").value(2006));

        mockMvc.perform(get("/api/simulator/scenarios"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(4));
    }

    @Test
    void curatorAnswersFromArchiveWithTransparentMode() throws Exception {
        mockMvc.perform(post("/api/curator/ask")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"question":"How did CRISPR and AI change medicine by 2046?"}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.mode").value("MUSEUM_ARCHIVE_RETRIEVAL"))
            .andExpect(jsonPath("$.citations.length()").isNotEmpty());
    }

    @Test
    void visitorCanRegisterExploreAndAdminEndpointIsProtected() throws Exception {
        MvcResult reg = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"nova@example.org","password":"password123","displayName":"Nova Explorer"}
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andReturn();

        JsonNode json = objectMapper.readTree(reg.getResponse().getContentAsString());
        String visitorToken = json.get("token").asText();

        mockMvc.perform(get("/api/passport")
                .header("Authorization", "Bearer " + visitorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalExhibitions").value(8));

        mockMvc.perform(get("/api/admin/stats")
                .header("Authorization", "Bearer " + visitorToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/passport/visit/invention/1")
                .header("Authorization", "Bearer " + visitorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.visitedInventionsCount").value(1));

        mockMvc.perform(post("/api/quizzes/ai-and-ethics-2046/submit")
                .header("Authorization", "Bearer " + visitorToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"selectedIndices":[0,1,1]}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.score").value(3))
            .andExpect(jsonPath("$.percentage").value(100));

        mockMvc.perform(post("/api/capsule")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"authorAlias":"Maya — Paris","focusTheme":"Climate & Oceans","message":"May 2046 celebrate restored oceans and open science."}
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.authorAlias").value("Maya — Paris"));
    }

    @Test
    void seededAdminCanAccessStats() throws Exception {
        MvcResult login = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"curator@humanity2046.org","password":"curator2046"}
                    """))
            .andExpect(status().isOk())
            .andReturn();

        String adminToken = objectMapper.readTree(login.getResponse().getContentAsString()).get("token").asText();
        mockMvc.perform(get("/api/admin/stats")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalInventions").value(24));
    }
}
