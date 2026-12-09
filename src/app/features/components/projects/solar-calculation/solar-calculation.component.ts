
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type CustomerType = 'home' | 'business';
type SolarSizeMode = 'auto' | 'custom';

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

  // CUSTOMER
  customerType: CustomerType = 'home';

  // ELECTRICITY INPUTS
  monthlyBill = 10000;
  electricityRate = 8.5;
  fixedMonthlyCharges = 770;
  dailyYield = 5;

  // SOLAR SYSTEM INPUTS
  solarSizeMode: SolarSizeMode = 'auto';
  customSolarCapacity = 5;

  // FINANCIAL PROJECTION
  annualEscalation = 2.77;
  projectionYears = 25;

  // CONSTANTS
  readonly daysPerMonth = 30;
  readonly roofAreaPerKw = 60;

  // --------------------------------
  // NUMBER VALIDATION
  // --------------------------------

  private numberValue(value: unknown, fallback = 0): number {
    const result = Number(value);
    return Number.isFinite(result) ? result : fallback;
  }

  get validInputs(): boolean {
    return (
      this.monthlyBill >= 0 &&
      this.electricityRate > 0 &&
      this.fixedMonthlyCharges >= 0 &&
      this.dailyYield >= 0.1 &&
      this.dailyYield <= 10 &&
      this.customSolarCapacity >= 0 &&
      this.customSolarCapacity <= 500 &&
      this.annualEscalation >= 0 &&
      this.annualEscalation <= 20 &&
      this.projectionYears >= 1 &&
      this.projectionYears <= 40
    );
  }

  // --------------------------------
  // ELECTRICITY BILL CALCULATIONS
  // --------------------------------

  get effectiveFixedCharges(): number {
    return Math.min(
      Math.max(this.fixedMonthlyCharges, 0),
      Math.max(this.monthlyBill, 0)
    );
  }

  get monthlyEnergyCharges(): number {
    return Math.max(
      0,
      this.monthlyBill - this.effectiveFixedCharges
    );
  }

  get monthlyUnits(): number {
    return this.monthlyEnergyCharges /
      Math.max(this.electricityRate, 0.01);
  }

  get dailyConsumption(): number {
    return this.monthlyUnits / this.daysPerMonth;
  }

  get yearlyUnits(): number {
    return this.monthlyUnits * 12;
  }

  // --------------------------------
  // RECOMMENDED SOLAR CAPACITY
  // --------------------------------

  get recommendedCapacity(): number {
    return this.monthlyUnits /
      (Math.max(this.dailyYield, 0.1) * this.daysPerMonth);
  }

  // --------------------------------
  // SELECTED SOLAR CAPACITY
  // --------------------------------

  get selectedSolarCapacity(): number {
    if (this.solarSizeMode === 'custom') {
      return this.customSolarCapacity;
    }

    return this.recommendedCapacity;
  }

  // --------------------------------
  // ROOF AREA
  // --------------------------------

  get selectedRoofArea(): number {
    return this.selectedSolarCapacity * this.roofAreaPerKw;
  }

  // --------------------------------
  // SOLAR GENERATION
  // --------------------------------

  get dailyGeneration(): number {
    return this.selectedSolarCapacity * this.dailyYield;
  }

  get monthlyGeneration(): number {
    return this.dailyGeneration * this.daysPerMonth;
  }

  get yearlyGeneration(): number {
    return this.monthlyGeneration * 12;
  }

  // --------------------------------
  // SOLAR ENERGY UTILIZATION
  // --------------------------------

  get solarUnitsUsed(): number {
    return Math.min(
      this.monthlyUnits,
      this.monthlyGeneration
    );
  }

  get remainingGridUnits(): number {
    return Math.max(
      0,
      this.monthlyUnits - this.monthlyGeneration
    );
  }

  get surplusSolarUnits(): number {
    return Math.max(
      0,
      this.monthlyGeneration - this.monthlyUnits
    );
  }

  get solarCoveragePercentage(): number {
    if (this.monthlyUnits <= 0) {
      return 0;
    }

    return Math.min(
      100,
      (this.solarUnitsUsed / this.monthlyUnits) * 100
    );
  }

  // --------------------------------
  // REMAINING ELECTRICITY BILL
  // --------------------------------

  get remainingEnergyCharges(): number {
    return this.remainingGridUnits * this.electricityRate;
  }

  get estimatedRemainingBill(): number {
    return this.effectiveFixedCharges +
      this.remainingEnergyCharges;
  }

  // --------------------------------
  // SAVINGS CALCULATIONS
  // --------------------------------

  get monthlySavings(): number {
    return Math.max(
      0,
      this.monthlyBill - this.estimatedRemainingBill
    );
  }

  get yearlySavings(): number {
    return this.monthlySavings * 12;
  }

  get savingsPercentage(): number {
    if (this.monthlyBill <= 0) {
      return 0;
    }

    return Math.min(
      100,
      (this.monthlySavings / this.monthlyBill) * 100
    );
  }

  get remainingBillPercentage(): number {
    if (this.monthlyBill <= 0) {
      return 0;
    }

    return Math.min(
      100,
      (this.estimatedRemainingBill / this.monthlyBill) * 100
    );
  }

  // --------------------------------
  // LONG-TERM SAVINGS
  // --------------------------------

  get escalationRate(): number {
    return this.annualEscalation / 100;
  }

  get lastYearSavings(): number {
    return this.yearlySavings *
      Math.pow(
        1 + this.escalationRate,
        this.projectionYears - 1
      );
  }

  get totalLifetimeSavings(): number {
    const rate = this.escalationRate;

    if (rate === 0) {
      return this.yearlySavings * this.projectionYears;
    }

    return this.yearlySavings *
      (
        (Math.pow(1 + rate, this.projectionYears) - 1) /
        rate
      );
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

  // --------------------------------
  // CUSTOMER TYPE
  // --------------------------------

  setCustomerType(type: CustomerType): void {
    this.customerType = type;
  }

  // --------------------------------
  // SOLAR SIZE MODE
  // --------------------------------

  setSolarSizeMode(mode: SolarSizeMode): void {
    this.solarSizeMode = mode;
  }

  // --------------------------------
  // INPUT CHANGE HANDLERS
  // --------------------------------

  onMonthlyBillChange(value: number | string | null): void {
    this.monthlyBill = Math.max(
      0,
      this.numberValue(value)
    );
  }

  onElectricityRateChange(value: number | string | null): void {
    this.electricityRate = Math.max(
      0.01,
      this.numberValue(value, 8.5)
    );
  }

  onFixedChargesChange(value: number | string | null): void {
    this.fixedMonthlyCharges = Math.max(
      0,
      this.numberValue(value, 770)
    );
  }

  onDailyYieldChange(value: number | string | null): void {
    this.dailyYield = Math.min(
      10,
      Math.max(
        0.1,
        this.numberValue(value, 5)
      )
    );
  }

  onCustomSolarCapacityChange(value: number | string | null): void {
    const capacity = this.numberValue(value);

    this.customSolarCapacity = Math.min(
      500,
      Math.max(0, capacity)
    );
  }

  onEscalationChange(value: number | string | null): void {
    this.annualEscalation = Math.min(
      20,
      Math.max(
        0,
        this.numberValue(value, 2.77)
      )
    );
  }

  onProjectionYearsChange(value: number | string | null): void {
    this.projectionYears = Math.min(
      40,
      Math.max(
        1,
        Math.round(this.numberValue(value, 25))
      )
    );
  }

  // --------------------------------
  // CURRENCY FORMAT
  // --------------------------------

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value || 0);
  }

  // --------------------------------
  // RESET
  // --------------------------------

  resetCalculator(): void {
    this.customerType = 'home';

    this.monthlyBill = 10000;
    this.electricityRate = 8.5;
    this.fixedMonthlyCharges = 770;
    this.dailyYield = 5;

    this.solarSizeMode = 'auto';
    this.customSolarCapacity = 5;

    this.annualEscalation = 2.77;
    this.projectionYears = 25;
  }

  // --------------------------------
  // WHATSAPP ENQUIRY
  // --------------------------------

  get whatsappUrl(): string {
    const message = `
Hello A-NIK & CO.

SOLAR INSTALLATION ENQUIRY

Customer Type: ${this.customerType}

Monthly Electricity Bill: ${this.formatCurrency(this.monthlyBill)}
Electricity Rate: ₹${this.electricityRate}/unit
Fixed Charges: ${this.formatCurrency(this.effectiveFixedCharges)}
Monthly Consumption: ${this.monthlyUnits.toFixed(0)} units

Solar Mode: ${this.solarSizeMode}
Recommended Capacity: ${this.recommendedCapacity.toFixed(2)} kW
Selected Capacity: ${this.selectedSolarCapacity.toFixed(2)} kW

Roof Area: ${this.selectedRoofArea.toFixed(0)} sq ft
Daily Generation: ${this.dailyGeneration.toFixed(0)} units
Monthly Generation: ${this.monthlyGeneration.toFixed(0)} units
Yearly Generation: ${this.yearlyGeneration.toFixed(0)} units

Solar Units Used: ${this.solarUnitsUsed.toFixed(0)}
Remaining Grid Units: ${this.remainingGridUnits.toFixed(0)}
Surplus Solar Units: ${this.surplusSolarUnits.toFixed(0)}

Estimated Remaining Bill: ${this.formatCurrency(this.estimatedRemainingBill)}
Monthly Savings: ${this.formatCurrency(this.monthlySavings)}
Yearly Savings: ${this.formatCurrency(this.yearlySavings)}
Solar Coverage: ${this.solarCoveragePercentage.toFixed(1)}%

Lifetime Savings: ${this.formatCurrency(this.totalLifetimeSavings)}

Please provide a solar quotation.

A-NIK & CO.
9830316065
www.anikandco.com
    `.trim();

    return `https://wa.me/919830316065?text=${encodeURIComponent(message)}`;
  }
}
