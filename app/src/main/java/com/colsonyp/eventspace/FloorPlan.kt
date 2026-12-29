package com.colsonyp.eventspace

import kotlin.math.roundToInt

/** A spot on the floor, in metres from the centre of the room. */
data class FloorSpot(val x: Float, val z: Float)

/** Floor area an item takes up, in metres. */
data class Footprint(val width: Float, val depth: Float)

/** The rules for where items may stand. Kept free of PICO code so it can be unit tested. */
data class FloorPlan(val width: Float, val depth: Float) {

    /** Moves [spot] as little as possible so that the whole item is inside the room. */
    fun keepInside(spot: FloorSpot, item: Footprint): FloorSpot {
        val maxX = ((width - item.width) / 2f).coerceAtLeast(0f)
        val maxZ = ((depth - item.depth) / 2f).coerceAtLeast(0f)
        return FloorSpot(spot.x.coerceIn(-maxX, maxX), spot.z.coerceIn(-maxZ, maxZ))
    }

    /** Lines the item up with a 10 cm grid, then keeps it inside the room. */
    fun snap(spot: FloorSpot, item: Footprint): FloorSpot =
        keepInside(FloorSpot(toGrid(spot.x), toGrid(spot.z)), item)

    private fun toGrid(metres: Float) = (metres * 10f).roundToInt() / 10f
}
