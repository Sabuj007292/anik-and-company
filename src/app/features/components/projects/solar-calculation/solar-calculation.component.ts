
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

  // Customer details
  customerType: CustomerType = 'home';

  // Electricity inputs
  monthlyBill = 10000;
  electricityRate = 8.5;
  dailyYield = 5;

  // Solar system size
  useCustomSolarSize = false;
  customSolarCapacity = 5;

  // Estimated remaining bill (manual estimate)
  remainingBill = 770;

  // Financial projection
  annualEscalation = 2.77;
  projectionYears = 25;

  // Constants
  readonly daysPerMonth = 30;
  readonly roofAreaPerKw = 60;

  // -----------------------------
  // INPUT VALIDATION
  // -----------------------------

  get validInputs(): boolean {
    return (
      this.monthlyBill >= 0 &&
      this.electricityRate > 0 &&
      this.dailyYield >= 0.1 &&
      this.dailyYield <= 10 &&
      this.remainingBill >= 0 &&
      this.annualEscalation >= 0 &&
      this.annualEscalation <= 20 &&
      this.projectionYears >= 1 &&
      this.projectionYears <= 40 &&
      (!this.useCustomSolarSize ||
        (this.customSolarCapacity > 0 && this.customSolarCapacity <= 500))
    );
  }

  private safeNumber(value: number | null | undefined, fallback = 0): number {
    return Number.isFinite(Number(value)) ? Number(value) : fallback;
  }

  // -----------------------------
  // ELECTRICITY CALCULATIONS
  // -----------------------------

  get monthlyUnits(): number {
    return this.monthlyBill / Math.max(this.electricityRate, 0.01);
  }

  get dailyConsumption(): number {
    return this.monthlyUnits / this.daysPerMonth;
  }

  get yearlyUnits(): number {
    return this.monthlyUnits * 12;
  }

  // -----------------------------
  // RECOMMENDED SOLAR CAPACITY
  // -----------------------------

  get recommendedCapacity(): number {
    return this.monthlyUnits /
      (Math.max(this.dailyYield, 0.1) * this.daysPerMonth);
  }

  // -----------------------------
  // ACTUAL SOLAR CAPACITY
  // -----------------------------

  get actualSolarCapacity(): number {
    return this.useCustomSolarSize
      ? this.safeNumber(this.customSolarCapacity)
      : this.recommendedCapacity;
  }

  // -----------------------------
  // ROOF AREA
  // -----------------------------

  get roofArea(): number {
    return this.recommendedCapacity * this.roofAreaPerKw;
  }

  get actualRoofArea(): number {
    return this.actualSolarCapacity * this.roofAreaPerKw;
  }

  // -----------------------------
  // SOLAR GENERATION
  // -----------------------------

  get actualDailyGeneration(): number {
    return this.actualSolarCapacity * this.dailyYield;
  }

  get actualMonthlyGeneration(): number {
    return this.actualDailyGeneration * this.daysPerMonth;
  }

  get actualYearlyGeneration(): number {
    return this.actualMonthlyGeneration * 12;
  }

  // -----------------------------
  // BILL AND SAVINGS
  // -----------------------------

  get effectiveRemainingBill(): number {
    return Math.min(
      Math.max(this.remainingBill, 0),
      Math.max(this.monthlyBill, 0)
    );
  }

  get monthlySavings(): number {
    return Math.max(0, this.monthlyBill - this.effectiveRemainingBill);
  }

  get yearlySavings(): number {
    return this.monthlySavings * 12;
  }

  get savingsPercentage(): number {
    if (this.monthlyBill <= 0) return 0;

    return (this.monthlySavings / this.monthlyBill) * 100;
  }

  get remainingBillPercentage(): number {
    if (this.monthlyBill <= 0) return 0;

    return (this.effectiveRemainingBill / this.monthlyBill) * 100;
  }

  // -----------------------------
  // LONG-TERM SAVINGS
  // -----------------------------

  get escalationRate(): number {
    return this.annualEscalation / 100;
  }

  get lastYearSavings(): number {
    return this.yearlySavings *
      Math.pow(1 + this.escalationRate, this.projectionYears - 1);
  }

  get totalLifetimeSavings(): number {
    const rate = this.escalationRate;

    if (rate === 0) {
      return this.yearlySavings * this.projectionYears;
    }

    return this.yearlySavings *
      ((Math.pow(1 + rate, this.projectionYears) - 1) / rate);
  }

  get yearlyProjection(): ProjectionRow[] {
    const rows: ProjectionRow[] = [];
    let cumulative = 0;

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

  // -----------------------------
  // CUSTOMER TYPE
  // -----------------------------

  setCustomerType(type: CustomerType): void {
    this.customerType = type;
  }

  // -----------------------------
  // INPUT CHANGE HANDLERS
  // -----------------------------

  onMonthlyBillChange(value: number | null): void {
    this.monthlyBill = Math.max(0, this.safeNumber(value));
    this.remainingBill = Math.min(
      this.remainingBill,
      this.monthlyBill
    );
  }

  onElectricityRateChange(value: number | null): void {
    this.electricityRate = Math.max(
      0.01,
      this.safeNumber(value, 8.5)
    );
  }

  onDailyYieldChange(value: number | null): void {
    this.dailyYield = Math.min(
      10,
      Math.max(0.1, this.safeNumber(value, 5))
    );
  }

  onRemainingBillChange(value: number | null): void {
    this.remainingBill = Math.min(
      this.monthlyBill,
      Math.max(0, this.safeNumber(value))
    );
  }

  onCustomSolarCapacityChange(value: number | null): void {
    this.customSolarCapacity = Math.min(
      500,
      Math.max(0, this.safeNumber(value))
    );
  }

  onEscalationChange(value: number | null): void {
    this.annualEscalation = Math.min(
      20,
      Math.max(0, this.safeNumber(value, 2.77))
    );
  }

  onProjectionYearsChange(value: number | null): void {
    this.projectionYears = Math.min(
      40,
      Math.max(1, Math.round(this.safeNumber(value, 25)))
    );
  }

  // -----------------------------
  // FORMAT CURRENCY
  // -----------------------------

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value || 0);
  }

  // -----------------------------
  // RESET
  // -----------------------------

  resetCalculator(): void {
    this.customerType = 'home';
    this.monthlyBill = 10000;
    this.electricityRate = 8.5;
    this.dailyYield = 5;

    this.useCustomSolarSize = false;
    this.customSolarCapacity = 5;

    this.remainingBill = 770;
    this.annualEscalation = 2.77;
    this.projectionYears = 25;
  }

  // -----------------------------
  // WHATSAPP ENQUIRY
  // -----------------------------

  get whatsappUrl(): string {
    const message = `
Hello A-NIK & CO.,

I want to enquire about a solar installation.

Customer Type: ${this.customerType}
Monthly Electricity Bill: ${this.formatCurrency(this.monthlyBill)}
Electricity Rate: ₹${this.electricityRate}/unit
Monthly Consumption: ${this.monthlyUnits.toFixed(0)} units
Recommended Solar Capacity: ${this.recommendedCapacity.toFixed(2)} kW
Selected Solar Capacity: ${this.actualSolarCapacity.toFixed(2)} kW
Required Roof Area: ${this.actualRoofArea.toFixed(0)} sq ft
Estimated Monthly Generation: ${this.actualMonthlyGeneration.toFixed(0)} units
Estimated Monthly Savings: ${this.formatCurrency(this.monthlySavings)}

Please contact me with a solar quotation.

Website: www.anikandco.com
    `.trim();

    return `https://wa.me/919830316065?text=${encodeURIComponent(message)}`;
  }
}
