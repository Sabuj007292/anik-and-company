
// import { CommonModule } from '@angular/common';
// import { Component } from '@angular/core';
// import { FormsModule } from '@angular/forms';

// type CustomerType = 'home' | 'business';
// type SolarSizeMode = 'auto' | 'custom';

// interface ProjectionRow {
//   year: number;
//   annual: number;
//   cumulative: number;
// }

// @Component({
//   selector: 'app-solar-calculator',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './solar-calculation.component.html',
//   styleUrls: ['./solar-calculation.component.css']
// })
// export class SolarCalculationComponent {

//   // CUSTOMER
//   customerType: CustomerType = 'home';

//   // ELECTRICITY INPUTS
//   monthlyBill = 10000;
//   electricityRate = 8.5;
//   fixedMonthlyCharges = 770;
//   dailyYield = 5;

//   // SOLAR SYSTEM INPUTS
//   solarSizeMode: SolarSizeMode = 'auto';
//   customSolarCapacity = 5;

//   // FINANCIAL PROJECTION
//   annualEscalation = 2.77;
//   projectionYears = 25;

//   // CONSTANTS
//   readonly daysPerMonth = 30;
//   readonly roofAreaPerKw = 60;

//   // --------------------------------
//   // NUMBER VALIDATION
//   // --------------------------------

//   private numberValue(value: unknown, fallback = 0): number {
//     const result = Number(value);
//     return Number.isFinite(result) ? result : fallback;
//   }

//   get validInputs(): boolean {
//     return (
//       this.monthlyBill >= 0 &&
//       this.electricityRate > 0 &&
//       this.fixedMonthlyCharges >= 0 &&
//       this.dailyYield >= 0.1 &&
//       this.dailyYield <= 10 &&
//       this.customSolarCapacity >= 0 &&
//       this.customSolarCapacity <= 500 &&
//       this.annualEscalation >= 0 &&
//       this.annualEscalation <= 20 &&
//       this.projectionYears >= 1 &&
//       this.projectionYears <= 40
//     );
//   }

//   // --------------------------------
//   // ELECTRICITY BILL CALCULATIONS
//   // --------------------------------

//   get effectiveFixedCharges(): number {
//     return Math.min(
//       Math.max(this.fixedMonthlyCharges, 0),
//       Math.max(this.monthlyBill, 0)
//     );
//   }

//   get monthlyEnergyCharges(): number {
//     return Math.max(
//       0,
//       this.monthlyBill - this.effectiveFixedCharges
//     );
//   }

//   get monthlyUnits(): number {
//     return this.monthlyEnergyCharges /
//       Math.max(this.electricityRate, 0.01);
//   }

//   get dailyConsumption(): number {
//     return this.monthlyUnits / this.daysPerMonth;
//   }

//   get yearlyUnits(): number {
//     return this.monthlyUnits * 12;
//   }

//   // --------------------------------
//   // RECOMMENDED SOLAR CAPACITY
//   // --------------------------------

//   get recommendedCapacity(): number {
//     return this.monthlyUnits /
//       (Math.max(this.dailyYield, 0.1) * this.daysPerMonth);
//   }

//   // --------------------------------
//   // SELECTED SOLAR CAPACITY
//   // --------------------------------

//   get selectedSolarCapacity(): number {
//     if (this.solarSizeMode === 'custom') {
//       return this.customSolarCapacity;
//     }

//     return this.recommendedCapacity;
//   }

//   // --------------------------------
//   // ROOF AREA
//   // --------------------------------

//   get selectedRoofArea(): number {
//     return this.selectedSolarCapacity * this.roofAreaPerKw;
//   }

//   // --------------------------------
//   // SOLAR GENERATION
//   // --------------------------------

//   get dailyGeneration(): number {
//     return this.selectedSolarCapacity * this.dailyYield;
//   }

//   get monthlyGeneration(): number {
//     return this.dailyGeneration * this.daysPerMonth;
//   }

//   get yearlyGeneration(): number {
//     return this.monthlyGeneration * 12;
//   }

//   // --------------------------------
//   // SOLAR ENERGY UTILIZATION
//   // --------------------------------

//   get solarUnitsUsed(): number {
//     return Math.min(
//       this.monthlyUnits,
//       this.monthlyGeneration
//     );
//   }

//   get remainingGridUnits(): number {
//     return Math.max(
//       0,
//       this.monthlyUnits - this.monthlyGeneration
//     );
//   }

//   get surplusSolarUnits(): number {
//     return Math.max(
//       0,
//       this.monthlyGeneration - this.monthlyUnits
//     );
//   }

//   get solarCoveragePercentage(): number {
//     if (this.monthlyUnits <= 0) {
//       return 0;
//     }

//     return Math.min(
//       100,
//       (this.solarUnitsUsed / this.monthlyUnits) * 100
//     );
//   }

//   // --------------------------------
//   // REMAINING ELECTRICITY BILL
//   // --------------------------------

//   get remainingEnergyCharges(): number {
//     return this.remainingGridUnits * this.electricityRate;
//   }

//   get estimatedRemainingBill(): number {
//     return this.effectiveFixedCharges +
//       this.remainingEnergyCharges;
//   }

//   // --------------------------------
//   // SAVINGS CALCULATIONS
//   // --------------------------------

//   get monthlySavings(): number {
//     return Math.max(
//       0,
//       this.monthlyBill - this.estimatedRemainingBill
//     );
//   }

//   get yearlySavings(): number {
//     return this.monthlySavings * 12;
//   }

//   get savingsPercentage(): number {
//     if (this.monthlyBill <= 0) {
//       return 0;
//     }

//     return Math.min(
//       100,
//       (this.monthlySavings / this.monthlyBill) * 100
//     );
//   }

//   get remainingBillPercentage(): number {
//     if (this.monthlyBill <= 0) {
//       return 0;
//     }

//     return Math.min(
//       100,
//       (this.estimatedRemainingBill / this.monthlyBill) * 100
//     );
//   }

//   // --------------------------------
//   // LONG-TERM SAVINGS
//   // --------------------------------

//   get escalationRate(): number {
//     return this.annualEscalation / 100;
//   }

//   get lastYearSavings(): number {
//     return this.yearlySavings *
//       Math.pow(
//         1 + this.escalationRate,
//         this.projectionYears - 1
//       );
//   }

//   get totalLifetimeSavings(): number {
//     const rate = this.escalationRate;

//     if (rate === 0) {
//       return this.yearlySavings * this.projectionYears;
//     }

//     return this.yearlySavings *
//       (
//         (Math.pow(1 + rate, this.projectionYears) - 1) /
//         rate
//       );
//   }

//   get yearlyProjection(): ProjectionRow[] {
//     const rows: ProjectionRow[] = [];
//     let cumulative = 0;

//     for (let year = 1; year <= this.projectionYears; year++) {
//       const annual =
//         this.yearlySavings *
//         Math.pow(1 + this.escalationRate, year - 1);

//       cumulative += annual;

//       rows.push({
//         year,
//         annual,
//         cumulative
//       });
//     }

//     return rows;
//   }

//   // --------------------------------
//   // CUSTOMER TYPE
//   // --------------------------------

//   setCustomerType(type: CustomerType): void {
//     this.customerType = type;
//   }

//   // --------------------------------
//   // SOLAR SIZE MODE
//   // --------------------------------

//   setSolarSizeMode(mode: SolarSizeMode): void {
//     this.solarSizeMode = mode;
//   }

//   // --------------------------------
//   // INPUT CHANGE HANDLERS
//   // --------------------------------

//   onMonthlyBillChange(value: number | string | null): void {
//     this.monthlyBill = Math.max(
//       0,
//       this.numberValue(value)
//     );
//   }

//   onElectricityRateChange(value: number | string | null): void {
//     this.electricityRate = Math.max(
//       0.01,
//       this.numberValue(value, 8.5)
//     );
//   }

//   onFixedChargesChange(value: number | string | null): void {
//     this.fixedMonthlyCharges = Math.max(
//       0,
//       this.numberValue(value, 770)
//     );
//   }

//   onDailyYieldChange(value: number | string | null): void {
//     this.dailyYield = Math.min(
//       10,
//       Math.max(
//         0.1,
//         this.numberValue(value, 5)
//       )
//     );
//   }

//   onCustomSolarCapacityChange(value: number | string | null): void {
//     const capacity = this.numberValue(value);

//     this.customSolarCapacity = Math.min(
//       500,
//       Math.max(0, capacity)
//     );
//   }

//   onEscalationChange(value: number | string | null): void {
//     this.annualEscalation = Math.min(
//       20,
//       Math.max(
//         0,
//         this.numberValue(value, 2.77)
//       )
//     );
//   }

//   onProjectionYearsChange(value: number | string | null): void {
//     this.projectionYears = Math.min(
//       40,
//       Math.max(
//         1,
//         Math.round(this.numberValue(value, 25))
//       )
//     );
//   }

//   // --------------------------------
//   // CURRENCY FORMAT
//   // --------------------------------

//   formatCurrency(value: number): string {
//     return new Intl.NumberFormat('en-IN', {
//       style: 'currency',
//       currency: 'INR',
//       maximumFractionDigits: 0
//     }).format(value || 0);
//   }

//   // --------------------------------
//   // RESET
//   // --------------------------------

//   resetCalculator(): void {
//     this.customerType = 'home';

//     this.monthlyBill = 10000;
//     this.electricityRate = 8.5;
//     this.fixedMonthlyCharges = 770;
//     this.dailyYield = 5;

//     this.solarSizeMode = 'auto';
//     this.customSolarCapacity = 5;

//     this.annualEscalation = 2.77;
//     this.projectionYears = 25;
//   }

//   // --------------------------------
//   // WHATSAPP ENQUIRY
//   // --------------------------------

//   get whatsappUrl(): string {
//     const message = `
// Hello A-NIK & CO.

// SOLAR INSTALLATION ENQUIRY

// Customer Type: ${this.customerType}

// Monthly Electricity Bill: ${this.formatCurrency(this.monthlyBill)}
// Electricity Rate: ₹${this.electricityRate}/unit
// Fixed Charges: ${this.formatCurrency(this.effectiveFixedCharges)}
// Monthly Consumption: ${this.monthlyUnits.toFixed(0)} units

// Solar Mode: ${this.solarSizeMode}
// Recommended Capacity: ${this.recommendedCapacity.toFixed(2)} kW
// Selected Capacity: ${this.selectedSolarCapacity.toFixed(2)} kW

// Roof Area: ${this.selectedRoofArea.toFixed(0)} sq ft
// Daily Generation: ${this.dailyGeneration.toFixed(0)} units
// Monthly Generation: ${this.monthlyGeneration.toFixed(0)} units
// Yearly Generation: ${this.yearlyGeneration.toFixed(0)} units

// Solar Units Used: ${this.solarUnitsUsed.toFixed(0)}
// Remaining Grid Units: ${this.remainingGridUnits.toFixed(0)}
// Surplus Solar Units: ${this.surplusSolarUnits.toFixed(0)}

// Estimated Remaining Bill: ${this.formatCurrency(this.estimatedRemainingBill)}
// Monthly Savings: ${this.formatCurrency(this.monthlySavings)}
// Yearly Savings: ${this.formatCurrency(this.yearlySavings)}
// Solar Coverage: ${this.solarCoveragePercentage.toFixed(1)}%

// Lifetime Savings: ${this.formatCurrency(this.totalLifetimeSavings)}

// Please provide a solar quotation.

// A-NIK & CO.
// 9830316065
// www.anikandco.com
//     `.trim();

//     return `https://wa.me/919830316065?text=${encodeURIComponent(message)}`;
//   }
// }

import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';

type CalculationMode = 'bill' | 'units' | 'roof';
type SolarSizeMode = 'recommended' | 'custom';
type CustomerCategory = 'Residential' | 'Commercial';

interface ProjectionRow {
  year: number;
  generation: number;
  savings: number;
  cumulativeSavings: number;
}

@Component({
  selector: 'app-solar-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './solar-calculation.component.html',
  styleUrls: ['./solar-calculation.component.css']
})
export class SolarCalculationComponent implements OnDestroy {
  // Input method
  calculationMode: CalculationMode = 'bill';
  monthlyBill = 2695;
  monthlyUnitsInput = 317;
  roofAreaInput = 180;

  // Customer and scheme
  state = 'West Bengal';
  tariffArea: 'Urban' | 'Rural' = 'Urban';
  customerCategory: CustomerCategory = 'Residential';
  subsidyType: 'dcr' | 'non-dcr' = 'dcr';

  // Electricity and solar assumptions (editable)
  electricityRate = 8.5;
  fixedMonthlyCharges = 0;
  dailyYield = 4.9;
  performanceRatio = 0.80;
  roofAreaPerKw = 60;

  // Solar system size selection
  solarSizeMode: SolarSizeMode = 'recommended';
  customSolarCapacity = 3;

  // Project cost and financial projection
  systemCostPerKw = 57000;
  projectionYears = 30;
  annualTariffEscalation = 2.5;
  annualDegradation = 0.5;
  co2KgPerKwh = 0.82;

  // Report and animation
  showReport = false;
  isCalculating = false;
  animatedValues: Record<string, number> = {};
  private animationFrame = 0;
  private animationToken = 0;

  // Optional customer details for enquiry/PDF
  customerName = '';
  consumerNumber = '';
  mobileNumber = '';
  installationAddress = '';

  ngOnDestroy(): void {
    this.stopAnimation();
  }

  private toNumber(value: number | string | null, fallback = 0): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  get validInput(): boolean {
    return this.monthlyBill >= 0 &&
      this.monthlyUnitsInput >= 0 &&
      this.roofAreaInput >= 0 &&
      this.electricityRate > 0 &&
      this.fixedMonthlyCharges >= 0 &&
      this.dailyYield >= 0.1 && this.dailyYield <= 10 &&
      this.performanceRatio > 0 && this.performanceRatio <= 1 &&
      this.systemCostPerKw >= 0 &&
      this.customSolarCapacity >= 0 && this.customSolarCapacity <= 500 &&
      this.annualTariffEscalation >= 0 && this.annualTariffEscalation <= 20 &&
      this.annualDegradation >= 0 && this.annualDegradation < 10 &&
      this.projectionYears >= 1 && this.projectionYears <= 40;
  }

  get effectiveBill(): number {
    return Math.max(0, this.monthlyBill);
  }

  get energyBill(): number {
    return Math.max(0, this.effectiveBill - Math.min(this.fixedMonthlyCharges, this.effectiveBill));
  }

  get monthlyUnits(): number {
    if (this.calculationMode === 'units') return Math.max(0, this.monthlyUnitsInput);
    if (this.calculationMode === 'roof') {
      // In roof mode, size is limited by roof area; consumption is estimated from
      // the bill only when a bill has been supplied.
      return this.monthlyBill > 0
        ? this.energyBill / Math.max(this.electricityRate, 0.01)
        : Math.max(0, this.monthlyUnitsInput);
    }
    return this.energyBill / Math.max(this.electricityRate, 0.01);
  }

  get effectiveMonthlyBill(): number {
    if (this.calculationMode === 'bill') return this.effectiveBill;
    return this.monthlyUnits * this.electricityRate + this.fixedMonthlyCharges;
  }

  get recommendedCapacity(): number {
    const consumptionBased = this.monthlyUnits / (this.dailyYield * this.performanceRatio * 30);
    if (this.calculationMode === 'roof') {
      const roofCapacity = this.roofAreaInput / this.roofAreaPerKw;
      return Math.max(0, Math.min(roofCapacity, consumptionBased || roofCapacity));
    }
    return Math.max(0, consumptionBased);
  }

  get selectedSolarCapacity(): number {
    return this.solarSizeMode === 'custom'
      ? Math.max(0, this.customSolarCapacity)
      : this.recommendedCapacity;
  }

  get selectedRoofArea(): number {
    return this.selectedSolarCapacity * this.roofAreaPerKw;
  }

  get dailyGeneration(): number {
    return this.selectedSolarCapacity * this.dailyYield * this.performanceRatio;
  }

  get monthlyGeneration(): number {
    return this.dailyGeneration * 30;
  }

  get annualGeneration(): number {
    return this.monthlyGeneration * 12;
  }

  get solarUnitsUsed(): number {
    return Math.min(this.monthlyUnits, this.monthlyGeneration);
  }

  get remainingGridUnits(): number {
    return Math.max(0, this.monthlyUnits - this.monthlyGeneration);
  }

  get surplusSolarUnits(): number {
    return Math.max(0, this.monthlyGeneration - this.monthlyUnits);
  }

  get solarCoveragePercentage(): number {
    return this.monthlyUnits > 0
      ? Math.min(100, this.solarUnitsUsed / this.monthlyUnits * 100)
      : 0;
  }

  get remainingEnergyCharges(): number {
    return this.remainingGridUnits * this.electricityRate;
  }

  get estimatedRemainingBill(): number {
    return Math.min(this.effectiveMonthlyBill,
      Math.min(this.fixedMonthlyCharges, this.effectiveMonthlyBill) + this.remainingEnergyCharges);
  }

  get monthlySavings(): number {
    return Math.max(0, this.effectiveMonthlyBill - this.estimatedRemainingBill);
  }

  get annualSavings(): number {
    return this.monthlySavings * 12;
  }

  get savingsPercentage(): number {
    return this.effectiveMonthlyBill > 0
      ? Math.min(100, this.monthlySavings / this.effectiveMonthlyBill * 100)
      : 0;
  }

  get systemCost(): number {
    return this.selectedSolarCapacity * this.systemCostPerKw;
  }

  get subsidyEligible(): boolean {
    return this.customerCategory === 'Residential' && this.subsidyType === 'dcr';
  }

  get subsidyAmount(): number {
    if (!this.subsidyEligible) return 0;
    const firstTwoKw = Math.min(this.selectedSolarCapacity, 2) * 30000;
    const nextOneKw = Math.min(Math.max(this.selectedSolarCapacity - 2, 0), 1) * 18000;
    return Math.min(78000, firstTwoKw + nextOneKw);
  }

  get netInvestment(): number {
    return Math.max(0, this.systemCost - this.subsidyAmount);
  }

  get simplePaybackYears(): number {
    return this.annualSavings > 0 ? this.netInvestment / this.annualSavings : 0;
  }

  get annualRoi(): number {
    return this.netInvestment > 0 ? this.annualSavings / this.netInvestment * 100 : 0;
  }

  get lifetimeGeneration(): number {
    let total = 0;
    for (let year = 0; year < this.projectionYears; year++) {
      total += this.annualGeneration * Math.pow(1 - this.annualDegradation / 100, year);
    }
    return total;
  }

  get lifetimeSavings(): number {
    let total = 0;
    for (let year = 0; year < this.projectionYears; year++) {
      const degradation = Math.pow(1 - this.annualDegradation / 100, year);
      const tariffGrowth = Math.pow(1 + this.annualTariffEscalation / 100, year);
      total += this.annualSavings * degradation * tariffGrowth;
    }
    return total;
  }

  get co2Tonnes(): number {
    return this.lifetimeGeneration * this.co2KgPerKwh / 1000;
  }

  get treeEquivalent(): number {
    return this.co2Tonnes / 0.62;
  }

  get projections(): ProjectionRow[] {
    let cumulativeSavings = 0;
    return Array.from({ length: this.projectionYears }, (_, index) => {
      const generation = this.annualGeneration * Math.pow(1 - this.annualDegradation / 100, index);
      const savings = this.annualSavings *
        Math.pow(1 - this.annualDegradation / 100, index) *
        Math.pow(1 + this.annualTariffEscalation / 100, index);
      cumulativeSavings += savings;
      return { year: index + 1, generation, savings, cumulativeSavings };
    });
  }

  get subsidyMessage(): string {
    if (this.customerCategory !== 'Residential') {
      return 'Residential PM Surya Ghar CFA is not available for commercial consumers.';
    }
    if (this.subsidyType !== 'dcr') {
      return 'The subsidy estimate is zero for this selection. Scheme eligibility requires compliant DCR modules and approval.';
    }
    return 'Indicative central financial assistance only. Final eligibility, system capacity and disbursement are subject to current scheme rules, portal approval and DISCOM verification.';
  }

  get reportTargets(): Record<string, number> {
    return {
      capacity: this.selectedSolarCapacity,
      daily: this.dailyGeneration,
      monthly: this.monthlyGeneration,
      annual: this.annualGeneration,
      lifetimeGeneration: this.lifetimeGeneration,
      monthlySavings: this.monthlySavings,
      annualSavings: this.annualSavings,
      lifetimeSavings: this.lifetimeSavings,
      systemCost: this.systemCost,
      subsidy: this.subsidyAmount,
      netInvestment: this.netInvestment,
      payback: this.simplePaybackYears,
      roi: this.annualRoi,
      co2: this.co2Tonnes,
      trees: this.treeEquivalent
    };
  }

  count(key: string): number {
    return this.animatedValues[key] ?? 0;
  }

  private stopAnimation(): void {
    this.animationToken++;
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    this.animationFrame = 0;
    this.isCalculating = false;
  }

  private animateReport(): void {
    this.stopAnimation();
    const token = this.animationToken;
    const targets = this.reportTargets;
    const startTime = performance.now();
    const duration = 1500;
    this.animatedValues = {};
    Object.keys(targets).forEach(key => this.animatedValues[key] = 0);

    const tick = (now: number) => {
      if (token !== this.animationToken) return;
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      for (const key of Object.keys(targets)) {
        this.animatedValues[key] = targets[key] * eased;
      }

      if (progress < 1) {
        this.animationFrame = requestAnimationFrame(tick);
      } else {
        this.animatedValues = { ...targets };
        this.animationFrame = 0;
        this.isCalculating = false;
      }
    };

    this.isCalculating = true;
    this.animationFrame = requestAnimationFrame(tick);
  }

  setMode(mode: CalculationMode): void {
    this.calculationMode = mode;
    this.showReport = false;
  }

  setSolarSizeMode(mode: SolarSizeMode): void {
    this.solarSizeMode = mode;
    this.showReport = false;
  }

  onBillChange(value: number | string | null): void {
    this.monthlyBill = Math.max(0, this.toNumber(value));
    this.showReport = false;
  }

  onUnitsChange(value: number | string | null): void {
    this.monthlyUnitsInput = Math.max(0, this.toNumber(value));
    this.showReport = false;
  }

  onRoofChange(value: number | string | null): void {
    this.roofAreaInput = Math.max(0, this.toNumber(value));
    this.showReport = false;
  }

  onRateChange(value: number | string | null): void {
    this.electricityRate = Math.min(30, Math.max(0.01, this.toNumber(value, 8.5)));
    this.showReport = false;
  }

  onFixedChargesChange(value: number | string | null): void {
    this.fixedMonthlyCharges = Math.max(0, this.toNumber(value));
    this.showReport = false;
  }

  onYieldChange(value: number | string | null): void {
    this.dailyYield = Math.min(10, Math.max(0.1, this.toNumber(value, 4.9)));
    this.showReport = false;
  }

  onCustomSolarCapacityChange(value: number | string | null): void {
    this.customSolarCapacity = Math.min(500, Math.max(0, this.toNumber(value)));
    this.showReport = false;
  }

  onSystemCostChange(value: number | string | null): void {
    this.systemCostPerKw = Math.max(0, this.toNumber(value, 57000));
    this.showReport = false;
  }

  onProjectionYearsChange(value: number | string | null): void {
    this.projectionYears = Math.min(40, Math.max(1, Math.round(this.toNumber(value, 30))));
    this.showReport = false;
  }

  onEscalationChange(value: number | string | null): void {
    this.annualTariffEscalation = Math.min(20, Math.max(0, this.toNumber(value, 2.5)));
    this.showReport = false;
  }

  onDegradationChange(value: number | string | null): void {
    this.annualDegradation = Math.min(9.9, Math.max(0, this.toNumber(value, 0.5)));
    this.showReport = false;
  }

  calculate(): void {
    if (!this.validInput || this.isCalculating) return;
    this.showReport = true;
    this.animatedValues = {};
    setTimeout(() => {
      document.getElementById('solar-report')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.animateReport();
    }, 80);
  }

  resetCalculator(): void {
    this.stopAnimation();
    this.calculationMode = 'bill';
    this.monthlyBill = 2695;
    this.monthlyUnitsInput = 317;
    this.roofAreaInput = 180;
    this.state = 'West Bengal';
    this.tariffArea = 'Urban';
    this.customerCategory = 'Residential';
    this.subsidyType = 'dcr';
    this.electricityRate = 8.5;
    this.fixedMonthlyCharges = 0;
    this.dailyYield = 4.9;
    this.performanceRatio = 0.80;
    this.solarSizeMode = 'recommended';
    this.customSolarCapacity = 3;
    this.systemCostPerKw = 57000;
    this.projectionYears = 30;
    this.annualTariffEscalation = 2.5;
    this.annualDegradation = 0.5;
    this.showReport = false;
    this.animatedValues = {};
  }

  money(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(Number.isFinite(value) ? value : 0);
  }

  number(value: number, digits = 0): string {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    }).format(Number.isFinite(value) ? value : 0);
  }

  get whatsappUrl(): string {
    const message = [
      'Hello A-NIK & CO., I would like a rooftop solar quotation.',
      `Customer: ${this.customerCategory}`,
      `Location: ${this.state} (${this.tariffArea})`,
      `Monthly bill: ${this.money(this.effectiveMonthlyBill)}`,
      `Electricity rate: ₹${this.number(this.electricityRate, 2)}/unit`,
      `Monthly consumption: ${this.number(this.monthlyUnits)} units`,
      `Recommended capacity: ${this.number(this.recommendedCapacity, 2)} kWp`,
      `Selected capacity: ${this.number(this.selectedSolarCapacity, 2)} kWp`,
      `Monthly generation: ${this.number(this.monthlyGeneration)} units`,
      `Monthly savings estimate: ${this.money(this.monthlySavings)}`,
      `Estimated subsidy: ${this.money(this.subsidyAmount)}`,
      `Net investment estimate: ${this.money(this.netInvestment)}`
    ].join('\n');
    return `https://wa.me/919830316065?text=${encodeURIComponent(message)}`;
  }

  emailReport(): void {
    const subject = encodeURIComponent('Solar Savings Report - A-NIK & CO.');
    const body = encodeURIComponent([
      'A-NIK & CO. - Solar Savings Report',
      `Location: ${this.state} (${this.tariffArea})`,
      `System size: ${this.number(this.selectedSolarCapacity, 2)} kWp`,
      `Monthly generation: ${this.number(this.monthlyGeneration)} kWh`,
      `Monthly savings: ${this.money(this.monthlySavings)}`,
      `Lifetime savings (${this.projectionYears} years): ${this.money(this.lifetimeSavings)}`,
      `Estimated subsidy: ${this.money(this.subsidyAmount)}`,
      `Net investment: ${this.money(this.netInvestment)}`
    ].join('\n'));
    window.location.href = `mailto:info@anikandco.com?subject=${subject}&body=${body}`;
  }

  downloadPdf(): void {
    window.print();
  }
}
