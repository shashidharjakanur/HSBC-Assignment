package com.housing.java_api.controller;

import com.housing.java_api.dto.MarketSummary;
import com.housing.java_api.dto.WhatIfRequest;
import com.housing.java_api.model.HouseRecord;
import com.housing.java_api.service.MarketService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/market")
@CrossOrigin("*")
public class MarketController {

    private final MarketService marketService;

    public MarketController(MarketService marketService) {
        this.marketService = marketService;
    }

    @GetMapping("/summary")
    public MarketSummary summary() {
        return marketService.getSummary();
    }

    @GetMapping("/records")
    public List<HouseRecord> records(
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice
    ) {
        return marketService.getRecords(bedrooms, minPrice, maxPrice);
    }

    @GetMapping("/segments")
    public Map<String, Object> segments() {
        return marketService.getSegments();
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @PostMapping("/what-if")
    public Object whatIf(
            @RequestBody WhatIfRequest request
    ) {
        return marketService.predict(request);
    }

}
