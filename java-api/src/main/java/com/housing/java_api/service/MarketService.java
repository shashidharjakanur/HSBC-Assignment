package com.housing.java_api.service;

import com.housing.java_api.dto.MarketSummary;
import com.housing.java_api.dto.WhatIfRequest;
import com.housing.java_api.model.HouseRecord;
import com.housing.java_api.util.CsvReaderUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MarketService {

    private final CsvReaderUtil csvReaderUtil;
    private final RestTemplate restTemplate;
    private final String mlApiUrl;

    public MarketService(
            CsvReaderUtil csvReaderUtil,
            RestTemplate restTemplate,
            @Value("${ml.api.url}") String mlApiUrl
    ) {
        this.csvReaderUtil = csvReaderUtil;
        this.restTemplate = restTemplate;
        this.mlApiUrl = mlApiUrl;
    }

    @Cacheable("marketSummary")
    public MarketSummary getSummary() {

        List<HouseRecord> records = getAllRecords();

        double averagePrice =
                records.stream()
                        .mapToDouble(HouseRecord::getPrice)
                        .average()
                        .orElse(0);

        double averageArea =
                records.stream()
                        .mapToDouble(HouseRecord::getSquareFootage)
                        .average()
                        .orElse(0);

        double minimumPrice =
                records.stream()
                        .mapToDouble(HouseRecord::getPrice)
                        .min()
                        .orElse(0);

        double maximumPrice =
                records.stream()
                        .mapToDouble(HouseRecord::getPrice)
                        .max()
                        .orElse(0);

        return new MarketSummary(
                averagePrice,
                averageArea,
                minimumPrice,
                maximumPrice,
                records.size()
        );

    }

    @Cacheable("marketRecords")
    public List<HouseRecord> getAllRecords() {
        return csvReaderUtil.loadData();
    }

    public List<HouseRecord> getRecords(Integer bedrooms, Double minPrice, Double maxPrice) {
        return getAllRecords().stream()
                .filter(record -> bedrooms == null || record.getBedrooms() == bedrooms)
                .filter(record -> minPrice == null || record.getPrice() >= minPrice)
                .filter(record -> maxPrice == null || record.getPrice() <= maxPrice)
                .sorted(Comparator.comparingDouble(HouseRecord::getPrice).reversed())
                .collect(Collectors.toList());
    }

    @Cacheable("marketSegments")
    public Map<String, Object> getSegments() {
        List<HouseRecord> records = getAllRecords();

        Map<Integer, Double> averagePriceByBedrooms = records.stream()
                .collect(Collectors.groupingBy(
                        HouseRecord::getBedrooms,
                        Collectors.averagingDouble(HouseRecord::getPrice)
                ));

        Map<String, Long> propertyCountByPriceBand = records.stream()
                .collect(Collectors.groupingBy(
                        this::priceBand,
                        Collectors.counting()
                ));

        return Map.of(
                "averagePriceByBedrooms", averagePriceByBedrooms,
                "propertyCountByPriceBand", propertyCountByPriceBand
        );
    }

    public Object predict(WhatIfRequest request) {

        Map<String, Object> body = Map.of(
                "square_footage", request.getSquareFootage(),
                "bedrooms", request.getBedrooms(),
                "bathrooms", request.getBathrooms(),
                "year_built", request.getYearBuilt(),
                "lot_size", request.getLotSize(),
                "distance_to_city_center", request.getDistanceToCityCenter(),
                "school_rating", request.getSchoolRating()
        );

        return restTemplate.postForObject(
                mlApiUrl,
                body,
                Object.class
        );

    }

    private String priceBand(HouseRecord record) {
        double price = record.getPrice();

        if (price < 250000) {
            return "Under 250k";
        }

        if (price < 350000) {
            return "250k-350k";
        }

        if (price < 450000) {
            return "350k-450k";
        }

        return "450k+";
    }
}
