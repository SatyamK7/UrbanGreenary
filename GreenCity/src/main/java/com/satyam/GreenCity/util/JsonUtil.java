package com.satyam.GreenCity.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

public class JsonUtil {
    private static final ObjectMapper mapper = new ObjectMapper();

    // ✅ Converts any object (Map, List, POJO, etc.) to a JSON String
    public static String toJson(Object obj) {
        try {
            return mapper.writeValueAsString(obj);
        } catch (Exception e) {
            throw new RuntimeException("Failed to convert to JSON", e);
        }
    }

    // ✅ Converts JSON String to JsonNode (used if needed for parsing)
    public static JsonNode toJsonNode(Object json) {
        try {
            if (json instanceof String jsonStr) {
                return mapper.readTree(jsonStr);
            } else {
                // Convert any object to JsonNode safely
                return mapper.valueToTree(json);
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse JSON", e);
        }
    }
}
