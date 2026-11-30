package dev.alejandrogv.hotel.Reservations.Pricing;

public class FlexibleRate extends RoomRate {

    @Override
    protected long applyRatePlan(long subtotal) {
        return subtotal;
    }
}