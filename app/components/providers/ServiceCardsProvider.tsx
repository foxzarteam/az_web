"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { InsuranceTypeOption, LoanProductTab, ServiceSliderCard } from "@/app/lib/services/types";
import {
  fetchActiveServiceCards,
  primeServicesClientCache,
} from "@/app/lib/services/fetchActiveServiceCards";

const ServiceCardsContext = createContext<ServiceSliderCard[] | null>(null);
const InsuranceTypesContext = createContext<InsuranceTypeOption[] | null>(null);
const LoanProductsContext = createContext<LoanProductTab[] | null>(null);
const VehicleCategoriesContext = createContext<InsuranceTypeOption[] | null>(null);

export function ServiceCardsProvider({
  cards,
  insuranceTypes = [],
  vehicleCategories = [],
  loanProducts = [],
  children,
}: {
  cards: ServiceSliderCard[];
  insuranceTypes?: InsuranceTypeOption[];
  vehicleCategories?: InsuranceTypeOption[];
  loanProducts?: LoanProductTab[];
  children: ReactNode;
}) {
  const [fetched, setFetched] = useState<Awaited<ReturnType<typeof fetchActiveServiceCards>> | null>(null);
  const serverHasData =
    cards.length > 0 ||
    insuranceTypes.length > 0 ||
    loanProducts.length > 0 ||
    vehicleCategories.length > 0;

  useEffect(() => {
    if (serverHasData) {
      primeServicesClientCache(cards, insuranceTypes, loanProducts, vehicleCategories);
      return;
    }
    let cancelled = false;
    void fetchActiveServiceCards().then((result) => {
      if (!cancelled && result.status === "ok") setFetched(result);
    });
    return () => {
      cancelled = true;
    };
  }, [serverHasData, cards, insuranceTypes, loanProducts, vehicleCategories]);

  const shownCards = fetched?.cards ?? cards;
  const shownInsurance = fetched?.insuranceTypes ?? insuranceTypes;
  const shownVehicles = fetched?.vehicleCategories ?? vehicleCategories;
  const shownLoans = fetched?.loanProducts ?? loanProducts;

  return (
    <ServiceCardsContext.Provider value={shownCards}>
      <InsuranceTypesContext.Provider value={shownInsurance}>
        <VehicleCategoriesContext.Provider value={shownVehicles}>
          <LoanProductsContext.Provider value={shownLoans}>
            {children}
          </LoanProductsContext.Provider>
        </VehicleCategoriesContext.Provider>
      </InsuranceTypesContext.Provider>
    </ServiceCardsContext.Provider>
  );
}

/** Services from root layout (empty if API failed at build/request). */
export function useServiceCards(): ServiceSliderCard[] {
  return useContext(ServiceCardsContext) ?? [];
}

/** Insurance subtypes from GET /api/services. Empty means use hardcoded fallback. */
export function useCatalogInsuranceTypes(): InsuranceTypeOption[] {
  return useContext(InsuranceTypesContext) ?? [];
}

/** Active loan products (slug ending in -loan), personal loan first. */
export function useLoanProducts(): LoanProductTab[] {
  return useContext(LoanProductsContext) ?? [];
}

/** Vehicle categories from GET /api/services. Empty means use the built-in list. */
export function useCatalogVehicleCategories(): InsuranceTypeOption[] {
  return useContext(VehicleCategoriesContext) ?? [];
}
