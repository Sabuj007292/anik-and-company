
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
  customerType: CustomerType = 'home';

  monthlyBill = 10000;
  electricityRate = 8.5;
  dailyYield = 5;

  // Editable estimate of the monthly bill after solar
  remainingBill = 770;

  annualEscalation = 2.77;
  projectionYears = 25;

  readonly daysPerMonth = 30;
  readonly roofAreaPerKw = 60;

  // -----------------------------
  // INPUT VALIDATION
  // -----------------------------

  get validInputs(): boolean {
    return (
      Number.isFinite(this.monthlyBill) &&
      this.monthlyBill > 0 &&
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

  // -----------------------------
  // ELECTRICITY CONSUMPTION
  // -----------------------------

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

  // -----------------------------
  // SOLAR SYSTEM SIZE
  // -----------------------------

  get recommendedCapacity(): number {
    if (!this.validInputs) {
      return 0;
    }

    return this.monthlyUnits /
      (this.dailyYield * this.daysPerMonth);
  }

  get roofArea(): number {
    return this.recommendedCapacity * this.roofAreaPerKw;
  }

  get minimumRoofArea(): number {
    return this.roofArea;
  }

  get maximumRoofArea(): number {
    return this.roofArea;
  }

  // -----------------------------
  // SOLAR GENERATION
  // -----------------------------

  get dailyGeneration(): number {
    return this.recommendedCapacity * this.dailyYield;
  }

  get monthlyGeneration(): number {
    return this.dailyGeneration * this.daysPerMonth;
  }

  get yearlyGeneration(): number {
    return this.monthlyGeneration * 12;
  }

  // -----------------------------
  // BILL AFTER SOLAR
  // -----------------------------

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

  // -----------------------------
  // COMPARISON BARS
  // -----------------------------

  get currentBillBar(): number {
    return this.monthlyBill > 0 ? 100 : 0;
  }

  get remainingBillBar(): number {
    return this.monthlyBill > 0
      ? (this.effectiveRemainingBill / this.monthlyBill) * 100
      : 0;
  }

  // -----------------------------
  // LONG-TERM PROJECTION
  // -----------------------------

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
      ((Math.pow(1 + rate, years) - 1) / rate);
  }

  get yearlyProjection(): ProjectionRow[] {
    const rows: ProjectionRow[] = [];
    let cumulative = 0;

    if (!this.validInputs) {
      return rows;
    }

    for (let year = 1; year <= this.projectionYears; year++) {
      const annual = this.yearlySavings *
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

  // -----------------------------
  // CUSTOMER TYPE
  // -----------------------------

  setCustomerType(type: CustomerType): void {
    this.customerType = type;
  }

  // -----------------------------
  // INPUT HANDLERS
  // -----------------------------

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

    this.remainingBill = Math.min(
      this.remainingBill,
      this.monthlyBill
    );
  }

  onRemainingBillChange(value: number | null): void {
    this.remainingBill = Math.max(
      0,
      this.numberOr(value, 0)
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
    const years = Math.round(this.numberOr(value, 25));
    this.projectionYears = Math.min(40, Math.max(1, years));
  }

  // -----------------------------
  // RESET
  // -----------------------------

  resetCalculator(): void {
    this.customerType = 'home';
    this.monthlyBill = 10000;
    this.electricityRate = 8.5;
    this.dailyYield = 5;
    this.remainingBill = 770;
    this.annualEscalation = 2.77;
    this.projectionYears = 25;
  }

  // -----------------------------
  // WHATSAPP ENQUIRY
  // -----------------------------

  get whatsappUrl(): string {
    const message = [
      'Hello A-NIK & CO.,',
      'I want a solar installation quotation.',
      `Customer type: ${this.customerType}`,
      `Monthly bill: Rs. ${this.monthlyBill}`,
      `Electricity tariff: Rs. ${this.electricityRate}/unit`,
      `Recommended capacity: ${this.recommendedCapacity.toFixed(2)} kW`,
      `Required roof area: ${this.roofArea.toFixed(0)} sq. ft.`
    ].join('\n');

    return `https://wa.me/919830316065?text=${encodeURIComponent(message)}`;
  }
}
