package dev.alejandrogv.hotel.Reservations.Pricing;

public abstract class RoomRate implements PricingPolicy {

    @Override
    public final long calculateTotal(int nightlyRateCop, int nights) {
        if (nightlyRateCop <= 0 || nights <= 0) {
            throw new IllegalArgumentException(
                    "Nightly rate and number of nights must be positive"
            );
        }

        long subtotal = (long) nightlyRateCop * nights;
        return applyRatePlan(subtotal);
    }

    protected abstract long applyRatePlan(long subtotal);
}