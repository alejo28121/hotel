package dev.alejandrogv.hotel.Reservations.Pricing;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PricingPolicyTest {

    @Test
    void flexibleRateChargesFullPrice() {
        PricingPolicy policy = new FlexibleRate();

        long total = policy.calculateTotal(380_000, 2);

        assertEquals(760_000L, total);
    }

    @Test
    void nonRefundableRateAppliesTenPercentDiscount() {
        PricingPolicy policy = new NonRefundableRate();

        long total = policy.calculateTotal(380_000, 2);

        assertEquals(684_000L, total);
    }

    @Test
    void nonRefundableRateRoundsHalfAPesoUp() {
        PricingPolicy policy = new NonRefundableRate();

        long total = policy.calculateTotal(1_005, 1);

        assertEquals(905L, total);
    }

    @Test
    void rejectsNonPositivePriceOrNights() {
        PricingPolicy policy = new FlexibleRate();

        assertThrows(IllegalArgumentException.class,
                () -> policy.calculateTotal(0, 2));

        assertThrows(IllegalArgumentException.class,
                () -> policy.calculateTotal(380_000, 0));
    }
}