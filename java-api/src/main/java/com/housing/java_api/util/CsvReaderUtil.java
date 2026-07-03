package com.housing.java_api.util;

import com.housing.java_api.model.HouseRecord;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@Component
public class CsvReaderUtil {

    private final String datasetPath;

    public CsvReaderUtil(
            @Value("${market.dataset.path:../data/training_properties.csv}") String datasetPath
    ) {
        this.datasetPath = datasetPath;
    }

    public List<HouseRecord> loadData() {

        List<HouseRecord> records = new ArrayList<>();

        try {

            BufferedReader reader = Files.newBufferedReader(resolveDatasetPath());

            reader.readLine();

            String line;

            while ((line = reader.readLine()) != null) {

                String[] values = line.split(",");

                HouseRecord record = new HouseRecord();

                record.setSquareFootage(Double.parseDouble(values[1]));
                record.setBedrooms(Integer.parseInt(values[2]));
                record.setBathrooms(Double.parseDouble(values[3]));
                record.setYearBuilt(Integer.parseInt(values[4]));
                record.setLotSize(Double.parseDouble(values[5]));
                record.setDistanceToCityCenter(Double.parseDouble(values[6]));
                record.setSchoolRating(Double.parseDouble(values[7]));
                record.setPrice(Double.parseDouble(values[8]));

                records.add(record);

            }

            reader.close();

        } catch (Exception e) {
            e.printStackTrace();
        }

        return records;

    }

    private Path resolveDatasetPath() throws IOException {
        Path configuredPath = Path.of(datasetPath);

        if (Files.exists(configuredPath)) {
            return configuredPath;
        }

        Path localRootPath = Path.of("data", "training_properties.csv");

        if (Files.exists(localRootPath)) {
            return localRootPath;
        }

        throw new IOException("Dataset not found at " + configuredPath.toAbsolutePath());
    }

}
