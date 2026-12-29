package com.colsonyp.eventspace

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import com.pico.spatial.core.container.SpatialViewContent
import com.pico.spatial.core.ecs.CollisionComponent
import com.pico.spatial.core.ecs.Entity
import com.pico.spatial.core.ecs.HoverEffectComponent
import com.pico.spatial.core.ecs.InteractableComponent
import com.pico.spatial.core.ecs.ModelEntity
import com.pico.spatial.core.ecs.TransformComponent
import com.pico.spatial.core.ecs.ViewCoordinateSpace
import com.pico.spatial.core.ecs.resource.BlendingMode
import com.pico.spatial.core.ecs.resource.MeshResource
import com.pico.spatial.core.ecs.resource.PhysicsMaterialResource
import com.pico.spatial.core.ecs.resource.ShapeResource
import com.pico.spatial.core.ecs.resource.UnlitMaterial
import com.pico.spatial.core.math.Color4
import com.pico.spatial.core.math.Vector3
import com.pico.spatial.ui.foundation.content.SpatialView
import com.pico.spatial.ui.foundation.gesture.TargetEntity
import com.pico.spatial.ui.foundation.gesture.detectSpatialDragGesture

private val ROOM = FloorPlan(width = 4f, depth = 3f)
private val TABLE = Footprint(width = 1.8f, depth = 0.75f)
private const val TABLE_HEIGHT = 0.74f

/** How far in front of the user the centre of the planned room is, in metres. */
private const val ROOM_DISTANCE = 2.5f

private val WOOD = Color4(0.79f, 0.54f, 0.33f, 1f)
private val WINE = Color4(0.42f, 0.07f, 0.21f, 1f)
private val CLOTH = Color4(1f, 1f, 1f, 1f)
private val LEG = Color4(0.2f, 0.16f, 0.23f, 1f)

/** A room floor with one table on it. Pinch the table and drag to move it. */
@Composable
fun EventRoomStage() {
    val context = LocalContext.current
    val scene = remember { EventRoomScene() }

    SpatialView(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(scene, context) {
                detectSpatialDragGesture(
                    context = context,
                    targetedToEntity = TargetEntity.any { it == scene.table },
                    onDragEnd = { scene.settle() },
                    onDragCancel = { scene.settle() },
                ) { drag ->
                    scene.drag(Vector3(drag.dragAmount.x, drag.dragAmount.y, drag.dragAmount.z))
                }
            },
        initial = { content, _ -> scene.build(content) },
    )
}

private class EventRoomScene {
    private val room = Entity()
    val table = Entity()
    private var content: SpatialViewContent? = null

    fun build(content: SpatialViewContent) {
        this.content = content

        room.addChild(box(Vector3(ROOM.width, 0.02f, ROOM.depth), Vector3(0f, 0.01f, 0f), WOOD))
        // A low edge on two sides shows where the walls will be.
        room.addChild(box(Vector3(ROOM.width, 0.1f, 0.04f), Vector3(0f, 0.05f, -ROOM.depth / 2f), WINE))
        room.addChild(box(Vector3(0.04f, 0.1f, ROOM.depth), Vector3(-ROOM.width / 2f, 0.05f, 0f), WINE))

        table.addChild(box(Vector3(TABLE.width, 0.04f, TABLE.depth), Vector3(0f, TABLE_HEIGHT - 0.02f, 0f), CLOTH))
        for (x in listOf(-0.82f, 0.82f)) for (z in listOf(-0.3f, 0.3f)) {
            table.addChild(box(Vector3(0.05f, 0.7f, 0.05f), Vector3(x, 0.35f, z), LEG))
        }
        // An entity can only be grabbed if it has both a collision shape and InteractableComponent.
        // The shape is centred on the entity's origin, which is on the floor, so it is made twice
        // the table's height to reach the table top.
        table.components.set(
            CollisionComponent(
                listOf(ShapeResource.createBox(Vector3(TABLE.width, TABLE_HEIGHT * 2f, TABLE.depth))),
                PhysicsMaterialResource(),
            )
        )
        table.components.set(InteractableComponent())
        table.components.set(HoverEffectComponent())
        room.addChild(table)

        moveTo(room, Vector3(0f, 0f, -ROOM_DISTANCE))
        content.addEntity(room)
    }

    /** [pixels] is how far the hand moved since the last event, in the view's own units. */
    fun drag(pixels: Vector3) {
        val view = content ?: return
        val from = view.convertPosition(Vector3.ZERO, ViewCoordinateSpace.Local, room)
        val to = view.convertPosition(pixels, ViewCoordinateSpace.Local, room)
        val moved = to - from
        val now = spot() ?: return
        place(ROOM.keepInside(FloorSpot(now.x + moved.x, now.z + moved.z), TABLE))
    }

    /** Lines the table up with the grid when it is let go. */
    fun settle() {
        spot()?.let { place(ROOM.snap(it, TABLE)) }
    }

    private fun spot(): FloorSpot? =
        table.components[TransformComponent::class.java]?.position?.let { FloorSpot(it.x, it.z) }

    private fun place(spot: FloorSpot) = moveTo(table, Vector3(spot.x, 0.02f, spot.z))

    private fun moveTo(entity: Entity, position: Vector3) {
        entity.components[TransformComponent::class.java]?.setPosition(position)
    }

    private fun box(size: Vector3, position: Vector3, color: Color4): Entity {
        val material = UnlitMaterial.create(BlendingMode.OPAQUE).apply { setBaseColor(color) }
        return ModelEntity(MeshResource.createBox(size), material).also { moveTo(it, position) }
    }
}
