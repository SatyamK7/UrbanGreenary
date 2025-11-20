package com.satyam.GreenCity.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.satyam.GreenCity.model.AreaEntity;
import com.satyam.GreenCity.repository.AreaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AreaService {

    @Autowired
    private AreaRepository repository;

    private final ObjectMapper mapper = new ObjectMapper();

    public AreaEntity saveGeoJson(Object geojson, String name) {
        try {
            String jsonString = mapper.writeValueAsString(geojson);

            // ✅ Save manually using native query so Postgres casts correctly
            repository.insertJsonb(name, jsonString);

            // You can still return a mock AreaEntity for response purposes
            AreaEntity area = new AreaEntity();
            area.setName(name);
            area.setGeojson(jsonString);
            return area;

        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize GeoJSON", e);
        }
    }

    public AreaEntity findById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public List<AreaEntity> findAll() {
        return repository.findAll();
    }
}
