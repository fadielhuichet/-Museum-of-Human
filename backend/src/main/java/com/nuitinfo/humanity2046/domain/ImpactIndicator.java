package com.nuitinfo.humanity2046.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "impact_indicators")
public class ImpactIndicator {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String domain;

    @Column(nullable = false, length = 140)
    private String metricLabel;

    @Column(name = "indicator_year", nullable = false)
    private int year;

    @Column(name = "indicator_value", nullable = false)
    private double value;

    @Column(nullable = false, length = 40)
    private String unit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DataNature dataNature;

    @Column(nullable = false, length = 400)
    private String methodologyNote;

    public ImpactIndicator() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDomain() { return domain; }
    public void setDomain(String domain) { this.domain = domain; }
    public String getMetricLabel() { return metricLabel; }
    public void setMetricLabel(String metricLabel) { this.metricLabel = metricLabel; }
    public int getYear() { return year; }
    public void setYear(int year) { this.year = year; }
    public double getValue() { return value; }
    public void setValue(double value) { this.value = value; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public DataNature getDataNature() { return dataNature; }
    public void setDataNature(DataNature dataNature) { this.dataNature = dataNature; }
    public String getMethodologyNote() { return methodologyNote; }
    public void setMethodologyNote(String methodologyNote) { this.methodologyNote = methodologyNote; }
}
