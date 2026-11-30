package dev.alejandrogv.hotel.Reservations.Pricing;

public interface PricingPolicy {

    long calculateTotal(int nightlyRateCop, int nights);
}