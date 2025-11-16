package main.back.person.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class ImportHistoryDto {
    private Long id;
    private String userLogin;
    private String status;
    private Integer importedCount;
    private LocalDateTime importDate;
}