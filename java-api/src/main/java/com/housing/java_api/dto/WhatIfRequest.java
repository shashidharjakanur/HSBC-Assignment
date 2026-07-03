package com.housing.java_api.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class WhatIfRequest {

    @JsonProperty("square_footage")
    private double squareFootage;
    private int bedrooms;
    private double bathrooms;
    @JsonProperty("year_built")
    private int yearBuilt;
    @JsonProperty("lot_size")
    private double lotSize;
    @JsonProperty("distance_to_city_center")
    private double distanceToCityCenter;
    @JsonProperty("school_rating")
    private double schoolRating;

    public WhatIfRequest() {
    }

    public double getSquareFootage() {
        return squareFootage;
    }

    public void setSquareFootage(double squareFootage) {
        this.squareFootage = squareFootage;
    }

    public int getBedrooms() {
        return bedrooms;
    }

    public void setBedrooms(int bedrooms) {
        this.bedrooms = bedrooms;
    }

    public double getBathrooms() {
        return bathrooms;
    }

    public void setBathrooms(double bathrooms) {
        this.bathrooms = bathrooms;
    }

    public int getYearBuilt() {
        return yearBuilt;
    }

    public void setYearBuilt(int yearBuilt) {
        this.yearBuilt = yearBuilt;
    }

    public double getLotSize() {
        return lotSize;
    }

    public void setLotSize(double lotSize) {
        this.lotSize = lotSize;
    }

    public double getDistanceToCityCenter() {
        return distanceToCityCenter;
    }

    public void setDistanceToCityCenter(double distanceToCityCenter) {
        this.distanceToCityCenter = distanceToCityCenter;
    }

    public double getSchoolRating() {
        return schoolRating;
    }

    public void setSchoolRating(double schoolRating) {
        this.schoolRating = schoolRating;
    }
}
