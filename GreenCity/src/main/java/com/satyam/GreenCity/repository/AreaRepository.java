package com.satyam.GreenCity.repository;

import com.satyam.GreenCity.model.AreaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface AreaRepository extends JpaRepository<AreaEntity, Long> {

    @Modifying
    @Transactional
    @Query(value = "INSERT INTO areas (name, geojson, created_at) VALUES (:name, CAST(:geojson AS jsonb), NOW())", nativeQuery = true)
    void insertJsonb(@Param("name") String name, @Param("geojson") String geojson);
}
