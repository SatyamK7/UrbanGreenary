package com.satyam.GreenCity.controller;

import com.satyam.GreenCity.model.AreaEntity;
import com.satyam.GreenCity.service.AreaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/areas")
//@CrossOrigin(origins = "http://localhost:5173/saved-areas")
public class AreaController {

    @Autowired
    private AreaService service;

    @PostMapping
    public ResponseEntity<?> receiveArea(@RequestBody Map<String, Object> payload) {
        try {
            String name = "user-area";
            if (payload.containsKey("properties")) {
                Object props = payload.get("properties");
                if (props instanceof Map<?, ?> map && map.get("name") != null) {
                    name = map.get("name").toString();
                }
            }

            AreaEntity saved = service.saveGeoJson(payload, name);

            // ✅ Use HashMap (tolerates nulls)
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Area saved successfully");
            response.put("id", saved != null ? saved.getId() : null);
            response.put("name", saved != null ? saved.getName() : name);

            // ✅ Return 200 only if ID was generated
            if (saved == null || saved.getId() == null) {
                response.put("warning", "Saved object has null ID — check DB config");
                return ResponseEntity.status(201).body(response);
            }

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();

            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("error", "❌ Failed to save area");
            error.put("detail", e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getArea(@PathVariable Long id) {
        AreaEntity e = service.findById(id);
        if (e == null) {
            Map<String, Object> notFound = new HashMap<>();
            notFound.put("error", "Area not found");
            notFound.put("id", id);
            return ResponseEntity.status(404).body(notFound);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", e.getId());
        response.put("name", e.getName());
        response.put("geojson", e.getGeojson());
        response.put("created_at", e.getCreatedAt());
        response.put("success", true);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public List<AreaEntity> getAllAreas() {
        return service.findAll();
    }
}
