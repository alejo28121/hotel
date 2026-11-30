package dev.alejandrogv.hotel.Reservations.Pricing;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class NonRefundableRate extends RoomRate {

    private static final BigDecimal PAYABLE_FRACTION = new BigDecimal("0.90");

    @Override
    protected long applyRatePlan(long subtotal) {
        return BigDecimal.valueOf(subtotal)
                .multiply(PAYABLE_FRACTION)
                .setScale(0, RoundingMode.HALF_UP)
                .longValueExact();
    }
}