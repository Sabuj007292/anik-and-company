
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type CustomerType = 'home' | 'business';

interface ProjectionRow {
  year: number;
  annual: number;
  cumulative: number;
}

@Component({
  selector: 'app-solar-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './solar-calculation.component.html',
  styleUrls: ['./solar-calculation.component.css']
})
export class SolarCalculationComponent {

  // =====================================
  // DEFAULT SETTINGS
  // =====================================

  customerType: CustomerType = 'home';

  monthlyBill = 10000;
  electricityRate = 8.5;
  dailyYield = 5;

  // Editable estimated bill after solar
  remainingBill = 770;

  annualEscalation = 2.77;
  projectionYears = 30;

  readonly daysPerMonth = 30;
  readonly roofAreaPerKw = 60;

  // =====================================
  // VALIDATION
  // =====================================

  get validInputs(): boolean {
    return (
      Number.isFinite(this.monthlyBill) &&
      this.monthlyBill >= 0 &&

      Number.isFinite(this.electricityRate) &&
      this.electricityRate > 0 &&

      Number.isFinite(this.dailyYield) &&
      this.dailyYield >= 0.1 &&
      this.dailyYield <= 10 &&

      Number.isFinite(this.remainingBill) &&
      this.remainingBill >= 0 &&

      Number.isFinite(this.annualEscalation) &&
      this.annualEscalation >= 0 &&
      this.annualEscalation <= 20 &&

      Number.isInteger(this.projectionYears) &&
      this.projectionYears >= 1 &&
      this.projectionYears <= 40
    );
  }

  // =====================================
  // ELECTRICITY CONSUMPTION
  // =====================================

  get monthlyUnits(): number {
    return this.validInputs
      ? this.monthlyBill / this.electricityRate
      : 0;
  }

  get dailyConsumption(): number {
    return this.monthlyUnits / this.daysPerMonth;
  }

  get yearlyUnits(): number {
    return this.monthlyUnits * 12;
  }

  // =====================================
  // SOLAR SYSTEM CAPACITY
  // =====================================

  get recommendedCapacity(): number {
    if (!this.validInputs) {
      return 0;
    }

    return this.monthlyUnits /
      (this.dailyYield * this.daysPerMonth);
  }

  // Roof area = capacity x 60 sq ft
  get roofArea(): number {
    return this.recommendedCapacity * this.roofAreaPerKw;
  }

  // Compatibility with existing HTML
  get minimumRoofArea(): number {
    return this.roofArea;
  }

  get maximumRoofArea(): number {
    return this.roofArea;
  }

  // =====================================
  // SOLAR GENERATION
  // =====================================

  get dailyGeneration(): number {
    return this.recommendedCapacity * this.dailyYield;
  }

  get monthlyGeneration(): number {
    return this.dailyGeneration * this.daysPerMonth;
  }

  get yearlyGeneration(): number {
    return this.monthlyGeneration * 12;
  }

  // =====================================
  // ELECTRICITY BILL AFTER SOLAR
  // =====================================

  get effectiveRemainingBill(): number {
    return Math.min(
      Math.max(0, this.remainingBill),
      Math.max(0, this.monthlyBill)
    );
  }

  get monthlySavings(): number {
    return Math.max(
      0,
      this.monthlyBill - this.effectiveRemainingBill
    );
  }

  get yearlySavings(): number {
    return this.monthlySavings * 12;
  }

  get savingsPercentage(): number {
    return this.monthlyBill > 0
      ? (this.monthlySavings / this.monthlyBill) * 100
      : 0;
  }

  // =====================================
  // BILL COMPARISON
  // =====================================

  get currentBillBar(): number {
    return this.monthlyBill > 0 ? 100 : 0;
  }

  get remainingBillBar(): number {
    return this.monthlyBill > 0
      ? this.effectiveRemainingBill / this.monthlyBill * 100
      : 0;
  }

  // =====================================
  // LONG-TERM SAVINGS
  // =====================================

  get escalationRate(): number {
    return this.annualEscalation / 100;
  }

  get lastYearSavings(): number {
    if (!this.validInputs) {
      return 0;
    }

    return this.yearlySavings *
      Math.pow(
        1 + this.escalationRate,
        this.projectionYears - 1
      );
  }

  get totalLifetimeSavings(): number {
    if (!this.validInputs) {
      return 0;
    }

    const rate = this.escalationRate;
    const years = this.projectionYears;

    if (rate === 0) {
      return this.yearlySavings * years;
    }

    return this.yearlySavings *
      (Math.pow(1 + rate, years) - 1) / rate;
  }

  get yearlyProjection(): ProjectionRow[] {
    const rows: ProjectionRow[] = [];
    let cumulative = 0;

    if (!this.validInputs) {
      return rows;
    }

    for (let year = 1; year <= this.projectionYears; year++) {
      const annual =
        this.yearlySavings *
        Math.pow(1 + this.escalationRate, year - 1);

      cumulative += annual;

      rows.push({
        year,
        annual,
        cumulative
      });
    }

    return rows;
  }

  // =====================================
  // CUSTOMER TYPE
  // =====================================

  setCustomerType(type: CustomerType): void {
    this.customerType = type;
  }

  // =====================================
  // INPUT HANDLERS
  // =====================================

  private numberOr(
    value: number | null,
    fallback: number
  ): number {
    return value !== null && Number.isFinite(value)
      ? value
      : fallback;
  }

  onMonthlyBillChange(value: number | null): void {
    this.monthlyBill = Math.max(
      0,
      this.numberOr(value, 0)
    );

    // Keep remaining bill within monthly bill
    this.remainingBill = Math.min(
      this.remainingBill,
      this.monthlyBill
    );
  }

  onRemainingBillChange(value: number | null): void {
    this.remainingBill = Math.min(
      this.monthlyBill,
      Math.max(0, this.numberOr(value, 0))
    );
  }

  onElectricityRateChange(value: number | null): void {
    this.electricityRate = Math.max(
      0.01,
      this.numberOr(value, 8.5)
    );
  }

  onDailyYieldChange(value: number | null): void {
    this.dailyYield = Math.min(
      10,
      Math.max(0.1, this.numberOr(value, 5))
    );
  }

  onEscalationChange(value: number | null): void {
    this.annualEscalation = Math.min(
      20,
      Math.max(0, this.numberOr(value, 2.77))
    );
  }

  onProjectionYearsChange(value: number | null): void {
    this.projectionYears = Math.min(
      40,
      Math.max(
        1,
        Math.round(this.numberOr(value, 30))
      )
    );
  }

  // =====================================
  // RESET CALCULATOR
  // =====================================

  resetCalculator(): void {
    this.customerType = 'home';

    this.monthlyBill = 10000;
    this.electricityRate = 8.5;
    this.dailyYield = 5;

    this.remainingBill = 770;

    this.annualEscalation = 2.77;
    this.projectionYears = 30;
  }

  // =====================================
  // WHATSAPP ENQUIRY
  // =====================================

  get whatsappUrl(): string {
    const message = [
      'Hello A-NIK & CO.',
      'I want a solar installation quotation.',
      `Customer Type: ${this.customerType}`,
      `Monthly Electricity Bill: Rs. ${this.monthlyBill.toFixed(0)}`,
      `Electricity Tariff: Rs. ${this.electricityRate.toFixed(2)}/unit`,
      `Monthly Consumption: ${this.monthlyUnits.toFixed(0)} units`,
      `Recommended Capacity: ${this.recommendedCapacity.toFixed(2)} kW`,
      `Required Roof Area: ${this.roofArea.toFixed(0)} sq. ft.`,
      `Estimated Monthly Generation: ${this.monthlyGeneration.toFixed(0)} units`,
      `Estimated Monthly Savings: Rs. ${this.monthlySavings.toFixed(0)}`
    ].join('\n');

    return `https://wa.me/919830316065?text=${encodeURIComponent(message)}`;
  }
}
