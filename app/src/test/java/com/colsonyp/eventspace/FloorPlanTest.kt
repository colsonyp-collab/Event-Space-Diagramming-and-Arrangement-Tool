package com.colsonyp.eventspace

import org.junit.Assert.assertEquals
import org.junit.Test

class FloorPlanTest {
    private val room = FloorPlan(width = 4f, depth = 3f)
    private val table = Footprint(width = 1.8f, depth = 0.8f)

    private fun check(x: Float, z: Float, actual: FloorSpot) {
        assertEquals(x, actual.x, 0.001f)
        assertEquals(z, actual.z, 0.001f)
    }

    @Test
    fun `an item already inside does not move`() =
        check(0.5f, -0.4f, room.keepInside(FloorSpot(0.5f, -0.4f), table))

    @Test
    fun `an item dragged through a wall stops at the wall`() =
        check(1.1f, -1.1f, room.keepInside(FloorSpot(9f, -9f), table))

    @Test
    fun `an item is lined up with the 10 cm grid`() =
        check(0.3f, -0.2f, room.snap(FloorSpot(0.34f, -0.16f), table))

    @Test
    fun `an item bigger than the room stays in the middle`() =
        check(0f, 0f, room.keepInside(FloorSpot(1f, 1f), Footprint(6f, 6f)))
}
