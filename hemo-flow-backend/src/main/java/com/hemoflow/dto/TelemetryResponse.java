package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class TelemetryResponse {
    private List<StorageChamberDto> chambers;
    private List<ShelfAlarmDto> alarms;
    private List<TelemetrySeriesPointDto> hourlySeries;

    @Data
    @Builder
    public static class StorageChamberDto {
        private String chamberId;
        private String name;
        private Double temperatureC;
        private Double targetMinC;
        private Double targetMaxC;
        private Double humidityPercent;
        private String status;
        private String storedComponent;
    }

    @Data
    @Builder
    public static class ShelfAlarmDto {
        private String alarmId;
        private String shelfCode;
        private String severity;
        private String message;
        private String timestamp;
    }

    @Data
    @Builder
    public static class TelemetrySeriesPointDto {
        private String time;
        private Double primaryVaultC;
        private Double plasmaBankC;
        private Double humidityPercent;
    }
}
