import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';

type CalculationMode = 'bill' | 'units' | 'roof';
type SolarSizeMode = 'recommended' | 'custom';
type CustomerCategory = 'Residential' | 'RWA' | 'Commercial';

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
  // Step 1: Customer input
  calculationMode: CalculationMode = 'bill';
  monthlyBill = 6074;
  monthlyUnitsInput = 317;
  roofAreaInput = 180;

  // Step 2: Customer profile and scheme selection
  state = 'West Bengal';
  customerCategory: CustomerCategory = 'Residential';
  subsidyType: 'dcr' | 'non-dcr' = 'dcr';

  // RWA / Group Housing Society common-facility eligibility inputs
  rwaHouseCount = 10;
  rwaExistingResidentialSolarKw = 0;

  // Electricity tariff
  electricityRate = 9.22;
  fixedMonthlyCharges = 0;

  // Fixed technical assumptions. These are intentionally not editable in the UI.
  private readonly dailyYield = 4.9;
  private readonly performanceRatio = 0.80;
  private readonly annualTariffEscalation = 2.5;
  private readonly annualDegradation = 0.5;

  // Site and system configuration
  roofAreaPerKw = 60;
  solarSizeMode: SolarSizeMode = 'recommended';
  customSolarCapacity = 3;
  systemCostPerKw = 44000;
  projectionYears = 30;

  // Environmental estimate
  co2KgPerKwh = 0.82;

  // Report and number animation
  showReport = false;
  isCalculating = false;
  animatedValues: Record<string, number> = {};
  private animationFrame = 0;
  private animationToken = 0;

  // Optional customer details for enquiry integrations
  customerName = '';
  consumerNumber = '';
  mobileNumber = '';
  installationAddress = '';

  ngOnDestroy(): void {
    this.stopAnimation();
  }
  constructor(private cdr: ChangeDetectorRef) {}

  private toNumber(value: number | string | null, fallback = 0): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  get validInput(): boolean {
    return this.monthlyBill >= 0 &&
      this.monthlyUnitsInput >= 0 &&
      this.roofAreaInput >= 0 &&
      this.electricityRate > 0 &&
      this.electricityRate <= 30 &&
      this.fixedMonthlyCharges >= 0 &&
      this.systemCostPerKw >= 0 &&
      this.customSolarCapacity >= 0 &&
      this.customSolarCapacity <= 500 &&
      this.projectionYears >= 1 &&
      this.projectionYears <= 40;
  }

  get effectiveBill(): number {
    return Math.max(0, this.monthlyBill);
  }

  get energyBill(): number {
    return Math.max(
      0,
      this.effectiveBill - Math.min(this.fixedMonthlyCharges, this.effectiveBill)
    );
  }

  get monthlyUnits(): number {
    if (this.calculationMode === 'units') {
      return Math.max(0, this.monthlyUnitsInput);
    }

    if (this.calculationMode === 'roof') {
      return this.monthlyBill > 0
        ? this.energyBill / Math.max(this.electricityRate, 0.01)
        : Math.max(0, this.monthlyUnitsInput);
    }

    return this.energyBill / Math.max(this.electricityRate, 0.01);
  }

  get effectiveMonthlyBill(): number {
    if (this.calculationMode === 'bill') {
      return this.effectiveBill;
    }
    return this.monthlyUnits * this.electricityRate + this.fixedMonthlyCharges;
  }

  get recommendedCapacity(): number {
    const dailySystemYield = this.dailyYield * this.performanceRatio;
    const consumptionBased = this.monthlyUnits / (dailySystemYield * 30);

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
      ? Math.min(100, (this.solarUnitsUsed / this.monthlyUnits) * 100)
      : 0;
  }

  get remainingEnergyCharges(): number {
    return this.remainingGridUnits * this.electricityRate;
  }

  get estimatedRemainingBill(): number {
    const fixed = Math.min(this.fixedMonthlyCharges, this.effectiveMonthlyBill);
    return Math.min(this.effectiveMonthlyBill, fixed + this.remainingEnergyCharges);
  }

  get monthlySavings(): number {
    return Math.max(0, this.effectiveMonthlyBill - this.estimatedRemainingBill);
  }

  // Use the exact same unrounded monthly savings value for every report metric.
  get annualSavings(): number {
    return this.monthlySavings * 12;
  }

  private get annualSavingsGrowthFactor(): number {
    const tariffGrowth = 1 + this.annualTariffEscalation / 100;
    const panelOutputRetention = 1 - this.annualDegradation / 100;
    return tariffGrowth * panelOutputRetention;
  }

  private savingsForProjectionYear(yearIndex: number): number {
    return this.annualSavings * Math.pow(this.annualSavingsGrowthFactor, yearIndex);
  }

  get savingsPercentage(): number {
    return this.effectiveMonthlyBill > 0
      ? Math.min(100, (this.monthlySavings / this.effectiveMonthlyBill) * 100)
      : 0;
  }

  get systemCost(): number {
    return this.selectedSolarCapacity * this.systemCostPerKw;
  }

  get subsidyEligible(): boolean {
    return this.subsidyType === 'dcr' &&
      (this.customerCategory === 'Residential' || this.customerCategory === 'RWA');
  }

  // RWA common-facility CFA is ₹18,000/kWp, subject to:
  // 500 kWp overall ceiling and 3 kWp per dwelling unit.
  // Existing individual rooftop systems count toward the per-household ceiling.
  get rwaEligibleCapacity(): number {
    const householdLimit = Math.max(0, this.rwaHouseCount) * 3;
    const remainingCapacityAfterIndividualSystems =
      Math.max(0, householdLimit - Math.max(0, this.rwaExistingResidentialSolarKw));

    return Math.min(
      Math.max(0, this.selectedSolarCapacity),
      500,
      remainingCapacityAfterIndividualSystems
    );
  }

  get subsidyCapacity(): number {
    if (this.customerCategory === 'RWA') {
      return this.rwaEligibleCapacity;
    }
    return Math.min(Math.max(0, this.selectedSolarCapacity), 3);
  }

  get subsidyAmount(): number {
    if (!this.subsidyEligible) {
      return 0;
    }

    if (this.customerCategory === 'RWA') {
      return this.rwaEligibleCapacity * 18000;
    }

    // Residential consumer CFA:
    // ₹30,000/kWp for first 2 kWp, then ₹18,000/kWp for next 1 kWp.
    // Maximum individual residential CFA = ₹78,000.
    const firstTwoKw = Math.min(this.selectedSolarCapacity, 2) * 30000;
    const additionalOneKw =
      Math.min(Math.max(this.selectedSolarCapacity - 2, 0), 1) * 18000;

    return Math.min(78000, firstTwoKw + additionalOneKw);
  }

  get netInvestment(): number {
    return Math.max(0, this.systemCost - this.subsidyAmount);
  }

  get simplePaybackYears(): number {
    return this.annualSavings > 0 ? this.netInvestment / this.annualSavings : 0;
  }

  get annualRoi(): number {
    return this.netInvestment > 0
      ? (this.annualSavings / this.netInvestment) * 100
      : 0;
  }

  get lifetimeGeneration(): number {
    let total = 0;
    for (let year = 0; year < this.projectionYears; year++) {
      total += this.annualGeneration *
        Math.pow(1 - this.annualDegradation / 100, year);
    }
    return total;
  }

  get lifetimeSavings(): number {
    let total = 0;

    for (let yearIndex = 0; yearIndex < this.projectionYears; yearIndex++) {
      total += this.savingsForProjectionYear(yearIndex);
    }

    return total;
  }

  get co2Tonnes(): number {
    return (this.lifetimeGeneration * this.co2KgPerKwh) / 1000;
  }

  get treeEquivalent(): number {
    return this.co2Tonnes / 0.62;
  }

  get projections(): ProjectionRow[] {
    let cumulativeSavings = 0;

    return Array.from({ length: this.projectionYears }, (_, index) => {
      const degradation = Math.pow(1 - this.annualDegradation / 100, index);
      const generation = this.annualGeneration * degradation;
      const savings = this.savingsForProjectionYear(index);

      cumulativeSavings += savings;

      return {
        year: index + 1,
        generation,
        savings,
        cumulativeSavings
      };
    });
  }

  get subsidyMessage(): string {
    if (this.customerCategory === 'Commercial') {
      return 'Commercial / industrial consumers are not eligible for residential PM Surya Ghar CFA. No subsidy has been deducted.';
    }

    if (this.subsidyType !== 'dcr') {
      return 'No subsidy has been included. Residential CFA requires eligible DCR modules and scheme approval.';
    }

    if (this.customerCategory === 'RWA') {
      return `Indicative RWA / GHS CFA: ₹18,000 per eligible kWp for common facilities, subject to a maximum of 500 kWp and 3 kWp per dwelling unit. Eligible capacity used here: ${this.rwaEligibleCapacity.toFixed(2)} kWp. Existing individual rooftop systems reduce the shared per-household capacity ceiling.`;
    }

    return 'Indicative residential CFA: ₹30,000/kWp for the first 2 kWp, plus ₹18,000/kWp for the next 1 kWp. Maximum individual subsidy is ₹78,000. Final eligibility and disbursement depend on DCR compliance, portal approval and DISCOM verification.';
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

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }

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

  Object.keys(targets).forEach(key => {
    this.animatedValues[key] = 0;
  });

  // Immediately refresh the report
  this.cdr.detectChanges();

  const tick = (now: number) => {
    if (token !== this.animationToken) return;

    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);

    Object.keys(targets).forEach(key => {
      this.animatedValues[key] = targets[key] * eased;
    });

    // IMPORTANT: Refresh Angular view on every animation frame
    this.cdr.detectChanges();

    if (progress < 1) {
      this.animationFrame = requestAnimationFrame(tick);
    } else {
      this.animatedValues = { ...targets };
      this.animationFrame = 0;
      this.isCalculating = false;

      // Final accurate values
      this.cdr.detectChanges();
    }
  };

  this.isCalculating = true;
  this.animationFrame = requestAnimationFrame(tick);
}

  setMode(mode: CalculationMode): void {
    this.calculationMode = mode;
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
    this.electricityRate = Math.min(30, Math.max(0.01, this.toNumber(value, 9.22)));
    this.showReport = false;
  }

  onFixedChargesChange(value: number | string | null): void {
    this.fixedMonthlyCharges = Math.max(0, this.toNumber(value));
    this.showReport = false;
  }

  onCustomSolarCapacityChange(value: number | string | null): void {
    this.customSolarCapacity = Math.min(500, Math.max(0, this.toNumber(value)));
    this.showReport = false;
  }

  onSystemCostChange(value: number | string | null): void {
    this.systemCostPerKw = Math.max(0, this.toNumber(value, 44000));
    this.showReport = false;
  }

  onProjectionYearsChange(value: number | string | null): void {
    this.projectionYears = Math.min(40, Math.max(1, Math.round(this.toNumber(value, 30))));
    this.showReport = false;
  }

 calculate(): void {
  if (!this.validInput || this.isCalculating) {
    return;
  }

  this.stopAnimation();
  this.showReport = true;
  this.animatedValues = {};

  this.cdr.detectChanges();

  requestAnimationFrame(() => {
    document.getElementById('solar-report')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });

    this.animateReport();
  });
}

  resetCalculator(): void {
    this.stopAnimation();
    this.calculationMode = 'bill';
    this.monthlyBill = 6074;
    this.monthlyUnitsInput = 317;
    this.roofAreaInput = 180;
    this.state = 'West Bengal';
    this.customerCategory = 'Residential';
    this.subsidyType = 'dcr';
    this.rwaHouseCount = 10;
    this.rwaExistingResidentialSolarKw = 0;
    this.electricityRate = 9.22;
    this.fixedMonthlyCharges = 0;
    this.solarSizeMode = 'recommended';
    this.customSolarCapacity = 3;
    this.systemCostPerKw = 44000;
    this.projectionYears = 30;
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

  moneyCompact(value: number): string {
    const safe = Number.isFinite(value) ? value : 0;
    if (safe >= 100000) {
      return `₹${(safe / 100000).toFixed(2)} L`;
    }
    return this.money(safe);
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
      `Customer category: ${this.customerCategory}`,
      `Location: ${this.state}`,
      `Monthly bill: ${this.money(this.effectiveMonthlyBill)}`,
      `Electricity rate: ₹${this.number(this.electricityRate, 2)}/unit`,
      `Monthly consumption: ${this.number(this.monthlyUnits)} units`,
      `Recommended capacity: ${this.number(this.recommendedCapacity, 2)} kWp`,
      `Selected capacity: ${this.number(this.selectedSolarCapacity, 2)} kWp`,
      `Monthly generation: ${this.number(this.monthlyGeneration)} kWh`,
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
      `Location: ${this.state}`,
      `Customer category: ${this.customerCategory}`,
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
