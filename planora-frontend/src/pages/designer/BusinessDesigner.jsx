import { useEffect, useMemo, useRef, useState } from 'react'
import { Plane, Vector3 } from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { Html} from '@react-three/drei'
import {
  Armchair, Box, CheckCircle2, Coffee, Copy, DoorOpen, LayoutGrid,
  MousePointer2, PanelsTopLeft, Pencil, Plus, RotateCcw, RotateCw, Ruler,
    Sofa, Store, Trash2, Move3D, Save, ArrowLeft, ArrowRight, ClipboardList
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getBusinessProfile } from '../../services/businessProfileService'
import { OrbitControls as ThreeOrbitControls } from 'three/addons/controls/OrbitControls.js'
import './BusinessDesigner.css'
import {
  createBusinessDesign,
  updateBusinessDesign,
  getBusinessDesigns,
} from '../../services/businessDesignerService'

const DESIGN_STORAGE_KEY = 'planora_business_design'

const initialFurniture = [
  { id: 1, type: 'counter', name: 'Service Counter', x: 2, z: 1.2, rotation: 0, color: '#482B50', material: 'wood', size: 1 },
  { id: 2, type: 'table', name: 'Cafe Table', x: 6, z: 2, rotation: 0, color: '#C6A15B', material: 'wood', size: 1 },
  { id: 3, type: 'chair', name: 'Chair', x: 5.4, z: 2, rotation: 0, color: '#727653', material: 'wood', size: 1 },
  { id: 4, type: 'chair', name: 'Chair', x: 6.6, z: 2, rotation: 0, color: '#727653', material: 'wood', size: 1 },
  { id: 5, type: 'table', name: 'Cafe Table', x: 3, z: 5, rotation: 0, color: '#C6A15B', material: 'wood', size: 1 },
  { id: 6, type: 'chair', name: 'Chair', x: 2.4, z: 5, rotation: 0, color: '#727653', material: 'wood', size: 1 },
  { id: 7, type: 'chair', name: 'Chair', x: 3.6, z: 5, rotation: 0, color: '#727653', material: 'wood', size: 1 },
]

const furnitureOptions = [
  { type: 'table', label: 'Cafe Table', icon: Coffee },
  { type: 'chair', label: 'Chair', icon: Armchair },
  { type: 'counter', label: 'Counter', icon: Store },
  { type: 'sofa', label: 'Sofa', icon: Sofa },
  { type: 'reception', label: 'Reception Desk', icon: Store },
  { type: 'shelf', label: 'Display Shelf', icon: PanelsTopLeft },
  { type: 'barstool', label: 'Bar Stool', icon: Armchair },
  { type: 'booth', label: 'Booth Seating', icon: Sofa },
  { type: 'plant', label: 'Indoor Plant', icon: Coffee },
  { type: 'lamp', label: 'Floor Lamp', icon: PanelsTopLeft },
  { type: 'decor', label: 'Decor / Display', icon: Box },
]

const furnitureColors = {
  table: '#C6A15B', chair: '#727653', counter: '#482B50',
  sofa: '#B98291', reception: '#482B50', shelf: '#A87950',
  barstool: '#727653', booth: '#B98291', plant: '#727653',
  lamp: '#C6A15B', decor: '#B98291',
}

const wallNames = ['front', 'back', 'left', 'right']
const defaultWallStyle = { color: '#482B50', design: 'paint' }
const floorPresets = {
  marble: '#E9DDCA', wood: '#A87950', ceramic: '#D8D0C4', terrazzo: '#B9B1A6',
  granite: '#77716D', concrete: '#AAA39A', vinyl: '#C5A17D',
  'pattern-tile': '#C7B7A4', 'polished-cement': '#99938C', carpet: '#8B7770',
}
const ceilingPresets = {
  plain: '#F8F4EF', gypsum: '#F1EADF', wood: '#A87950', false: '#E9DDCA',
  coffered: '#E2D7C8', acoustic: '#C9C7BD', metal: '#AEB5B8',
  industrial: '#77716D', cove: '#E9D7B3', decorative: '#B98291',
}

const ROOM_VARIANTS = {
  floor: [
    ['Marble', 'marble', '#E9DDCA', 'linear-gradient(135deg,#f7f2e9 25%,#d7c9b8 26%,#f7f2e9 28%,#e6d9c8 55%,#cbbba8 56%,#f7f2e9 58%)'],
    ['Oak Wood', 'wood', '#A87950', 'repeating-linear-gradient(90deg,#a87950 0 12px,#8c633f 13px 15px)'],
    ['Ceramic Tile', 'ceramic', '#D8D0C4', 'repeating-linear-gradient(0deg,#ded8ce 0 24px,#b9afa2 25px 26px),repeating-linear-gradient(90deg,transparent 0 24px,#b9afa2 25px 26px)'],
    ['Terrazzo', 'terrazzo', '#B9B1A6', 'radial-gradient(#8e8376 1px,transparent 2px),radial-gradient(#d7cfc3 1px,transparent 2px),#c9c0b4'],
    ['Dark Granite', 'granite', '#77716D', 'radial-gradient(#aaa 1px,transparent 2px),#68615d'],
    ['Concrete', 'concrete', '#AAA39A', 'linear-gradient(135deg,#bdb7ae,#8e8982)'],
    ['Vinyl Plank', 'vinyl', '#C5A17D', 'repeating-linear-gradient(90deg,#c5a17d 0 22px,#a9835e 23px 24px)'],
    ['Pattern Tile', 'pattern-tile', '#C7B7A4', 'repeating-linear-gradient(45deg,#c7b7a4 0 12px,#e6d9c7 13px 24px)'],
    ['Polished Cement', 'polished-cement', '#99938C', 'linear-gradient(120deg,#aaa49d,#77716b,#b5afa8)'],
    ['Luxury Carpet', 'carpet', '#8B7770', 'radial-gradient(#b7a49b 1px,transparent 1.5px),#89756d'],
  ],
  wall: [
    ['Paint Finish', 'paint', '#482B50', 'linear-gradient(135deg,#482b50,#735779)'],
    ['Wallpaper', 'wallpaper', '#B98291', 'repeating-linear-gradient(45deg,#b98291 0 8px,#d7aab5 9px 10px)'],
    ['Wood Panels', 'wood', '#A87950', 'repeating-linear-gradient(90deg,#a87950 0 18px,#805a3b 19px 21px)'],
    ['Brick Texture', 'brick', '#A75F4C', 'repeating-linear-gradient(0deg,#a75f4c 0 12px,#d69a83 13px 14px)'],
    ['Stone Cladding', 'stone', '#9A9389', 'linear-gradient(135deg,#aaa49a,#777168)'],
    ['Exposed Concrete', 'concrete', '#AAA39A', 'linear-gradient(120deg,#c0bbb3,#8b867e)'],
    ['Glass Wall', 'glass', '#A8D3E2', 'linear-gradient(135deg,#d8f0f6,#83b8ca)'],
    ['Metal Panels', 'metal', '#7E8589', 'repeating-linear-gradient(90deg,#aab0b2 0 16px,#6d7478 17px 18px)'],
    ['Textured Plaster', 'plaster', '#D5C7B7', 'radial-gradient(#b6a694 1px,transparent 2px),#d5c7b7'],
    ['Acoustic Panels', 'acoustic', '#727653', 'repeating-linear-gradient(45deg,#727653 0 12px,#929777 13px 14px)'],
  ],
  door: [
    ['Single Glass', 'glass', '#A8D3E2', 'linear-gradient(90deg,#c8edf5,#80b8cb)'],
    ['Solid Wood', 'wood', '#A87950', 'repeating-linear-gradient(90deg,#a87950 0 12px,#805a3b 13px 15px)'],
    ['Double Leaf', 'double', '#C6A15B', 'linear-gradient(90deg,#c6a15b 0 48%,#482b50 49% 51%,#d7b979 52%)'],
    ['Sliding Glass', 'sliding', '#9BCAD8', 'linear-gradient(90deg,#d9f2f7 0 48%,#8fbac8 49% 51%,#d9f2f7 52%)'],
    ['French Door', 'french', '#C6A15B', 'repeating-linear-gradient(90deg,#c6a15b 0 5px,#d9eef2 6px 20px)'],
    ['Steel Security', 'metal', '#7E8589', 'linear-gradient(90deg,#626b70,#aeb6b9,#626b70)'],
    ['Fire Rated', 'fire', '#A34655', 'linear-gradient(135deg,#a34655,#6e2633)'],
    ['Roller Shutter', 'roller', '#8B9296', 'repeating-linear-gradient(0deg,#aeb4b7 0 5px,#71797d 6px 7px)'],
    ['Folding Door', 'folding', '#B98291', 'repeating-linear-gradient(90deg,#b98291 0 10px,#e0b9c2 11px 12px)'],
    ['Automatic Sensor', 'automatic', '#A8D3E2', 'linear-gradient(90deg,#e4f7fa,#8bbdca)'],
  ],
  window: [
    ['Fixed Glass', 'glass', '#A8D3E2', 'linear-gradient(135deg,#e4f7fa,#80b8cb)'],
    ['Sliding Window', 'sliding', '#9BCAD8', 'linear-gradient(90deg,#d8f1f6 0 48%,#6e9eac 49% 51%,#d8f1f6 52%)'],
    ['Casement Window', 'casement', '#A8D3E2', 'linear-gradient(135deg,#d8f1f6 45%,#6e9eac 46% 48%,#d8f1f6 49%)'],
    ['Awning Window', 'awning', '#A8D3E2', 'linear-gradient(160deg,#d8f1f6 50%,#6e9eac 51% 54%,#d8f1f6 55%)'],
    ['Bay Window', 'bay', '#9BCAD8', 'linear-gradient(90deg,#d8f1f6,#79aab8,#d8f1f6)'],
    ['Picture Window', 'picture', '#A8D3E2', 'linear-gradient(135deg,#d8f1f6,#9bcad8)'],
    ['Louvre Window', 'louvre', '#A8D3E2', 'repeating-linear-gradient(0deg,#d8f1f6 0 5px,#6e9eac 6px 7px)'],
    ['Frosted Glass', 'frosted', '#C6DDE2', 'repeating-linear-gradient(45deg,#e7f1f2 0 6px,#b9d0d5 7px 8px)'],
    ['Tinted Glass', 'tinted', '#6E8999', 'linear-gradient(135deg,#6e8999,#a8c5d0)'],
    ['Skylight', 'skylight', '#B8DDE7', 'linear-gradient(135deg,#eafaff,#80b8cb)'],
  ],
  ceiling: [
    ['Plain Ceiling', 'plain', '#F8F4EF', 'linear-gradient(135deg,#fff,#e7dfd4)'],
    ['Gypsum Board', 'gypsum', '#F1EADF', 'repeating-linear-gradient(90deg,#f1eadf 0 30px,#ddd3c6 31px 32px)'],
    ['Wood Slats', 'wood', '#A87950', 'repeating-linear-gradient(90deg,#a87950 0 12px,#805a3b 13px 15px)'],
    ['False Ceiling', 'false', '#E9DDCA', 'linear-gradient(135deg,#f7f0e6,#d9cbb9)'],
    ['Coffered Ceiling', 'coffered', '#E2D7C8', 'repeating-linear-gradient(0deg,#e2d7c8 0 22px,#b9aa98 23px 24px),repeating-linear-gradient(90deg,transparent 0 22px,#b9aa98 23px 24px)'],
    ['Acoustic Ceiling', 'acoustic', '#C9C7BD', 'radial-gradient(#99988d 1px,transparent 2px),#c9c7bd'],
    ['Metal Grid', 'metal', '#AEB5B8', 'repeating-linear-gradient(0deg,#c7ccce 0 18px,#8b9498 19px 20px)'],
    ['Exposed Industrial', 'industrial', '#77716D', 'linear-gradient(135deg,#8d8984,#56524e)'],
    ['Cove Lighting', 'cove', '#E9D7B3', 'linear-gradient(135deg,#fff3d5,#d8bd8b)'],
    ['Decorative Panels', 'decorative', '#B98291', 'repeating-linear-gradient(45deg,#b98291 0 14px,#d6aab5 15px 16px)'],
  ],
}


const createFacilitySettings = (facility, existing = {}) => ({
  width: existing.width ?? 2.5,
  length: existing.length ?? 2.5,
  height: existing.height ?? 3,
  x: existing.x ?? 1,
  z: existing.z ?? 1,
  rotation: existing.rotation ?? 0,
  equipment: existing.equipment ?? [],
})

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)
const makeId = () => Date.now() + Math.floor(Math.random() * 100000)

const getProfileSelections = (items, prefix) => (
  Array.isArray(items)
    ? items
        .filter(item => typeof item === 'string' && item.startsWith(`${prefix}:`))
        .map(item => item.replace(new RegExp(`^${prefix}:\\s*`), '').trim())
        .filter(Boolean)
    : []
)

const normalizeSelectedFacilities = items => (
  Array.isArray(items)
    ? items
        .filter(item => typeof item === 'string')
        .map(item => item.startsWith('Facility:') ? item.replace(/^Facility:\s*/, '').trim() : item.trim())
        .filter(item => item && !item.startsWith('Requirement:'))
    : []
)

const createDoor = (wall = 'front') => ({
  id: makeId(),
  wall,
  type: 'glass',
  position: 0.5,
  width: 1.2,
  height: 2.2,
  material: 'glass',
  color: '#A8C9D4',
  handle: 'gold',
})

const createWindow = (wall = 'right') => ({
  id: makeId(),
  wall,
  type: 'glass',
  position: 0.5,
  width: 1.8,
  height: 1.2,
  sillHeight: 0.9,
  glassStyle: 'clear',
  frameColor: '#C6A15B',
  frameMaterial: 'aluminium',
})

function getSavedDesign() {
  try {
    const saved = localStorage.getItem(DESIGN_STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch (error) {
    console.error('Unable to load saved design:', error)
    return null
  }
}
function CafeControls({ enabled, preset = 'orbit', width = 10, length = 8 }) {
  const { camera, gl } = useThree()
  const ref = useRef(null)

  useEffect(() => {
    const controls = new ThreeOrbitControls(camera, gl.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 5
    controls.maxDistance = 30
    controls.maxPolarAngle = Math.PI / 2.05
    controls.target.set(0, 1, 0)
    controls.update()

    ref.current = controls

    return () => {
      controls.dispose()
      ref.current = null
    }
  }, [camera, gl])

  useEffect(() => {
    if (!ref.current) return
    ref.current.enabled = enabled
  }, [enabled])

  useEffect(() => {
    const distance = Math.max(width, length) * 1.25
    const positions = {
      orbit: [distance, distance * 0.85, distance],
      top: [0, distance * 1.7, 0.001],
      front: [0, distance * 0.55, -distance],
      back: [0, distance * 0.55, distance],
      left: [-distance, distance * 0.55, 0],
      right: [distance, distance * 0.55, 0],
    }
    const next = positions[preset] || positions.orbit
    camera.position.set(...next)
    camera.lookAt(0, 1, 0)
    if (ref.current) {
      ref.current.target.set(0, 1, 0)
      ref.current.update()
    }
  }, [preset, width, length, camera])

  return null
}

function WallWithOpening({
  side, width, length, height, doors, windows, color, design
}) {
  const horizontal = side === 'front' || side === 'back'
  const wallLength = horizontal ? width : length
  const thickness = 0.16

  const centerX =
    side === 'left' ? -width / 2 :
    side === 'right' ? width / 2 : 0

  const centerZ =
    side === 'front' ? -length / 2 :
    side === 'back' ? length / 2 : 0

  const opening = doors[0] || windows[0]
  const isDoor = Boolean(doors[0])
  const openingWidth = opening
    ? Math.min(opening.width, wallLength * 0.7)
    : 0

  const openingCenter = opening
    ? (opening.position - 0.5) * wallLength
    : 0

  const leftEdge = openingCenter - openingWidth / 2
  const rightEdge = openingCenter + openingWidth / 2
  const segments = []

  if (!opening) {
    segments.push({
      key: 'whole',
      x: 0,
      y: height / 2,
      w: wallLength,
      h: height,
    })
  } else {
    const leftWidth = Math.max(0, leftEdge + wallLength / 2)
    const rightWidth = Math.max(0, wallLength / 2 - rightEdge)

    if (leftWidth > 0.05) {
      segments.push({
        key: 'left',
        x: -wallLength / 2 + leftWidth / 2,
        y: height / 2,
        w: leftWidth,
        h: height,
      })
    }

    if (rightWidth > 0.05) {
      segments.push({
        key: 'right',
        x: rightEdge + rightWidth / 2,
        y: height / 2,
        w: rightWidth,
        h: height,
      })
    }

    if (isDoor) {
      const top = Math.max(0, height - opening.height)

      if (top > 0.05) {
        segments.push({
          key: 'top',
          x: openingCenter,
          y: opening.height + top / 2,
          w: openingWidth,
          h: top,
        })
      }
    } else {
      const bottom = opening.sillHeight
      const top = Math.max(
        0,
        height - opening.sillHeight - opening.height
      )

      if (bottom > 0.05) {
        segments.push({
          key: 'bottom',
          x: openingCenter,
          y: bottom / 2,
          w: openingWidth,
          h: bottom,
        })
      }

      if (top > 0.05) {
        segments.push({
          key: 'top',
          x: openingCenter,
          y: opening.sillHeight + opening.height + top / 2,
          w: openingWidth,
          h: top,
        })
      }
    }
  }

  const frameColor = opening?.frameColor || '#C6A15B'

  return (
    <group
      position={[centerX, 0, centerZ]}
      rotation={[0, horizontal ? 0 : Math.PI / 2, 0]}
    >
      {segments.map(s => (
        <mesh
          key={s.key}
          position={[s.x, s.y, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[s.w, s.h, thickness]} />
          <meshStandardMaterial
            color={color}
            roughness={
              design === 'wood' ? 0.72 :
              design === 'glass' ? 0.18 : 0.88
            }
            metalness={design === 'metal' ? 0.55 : 0}
          />
        </mesh>
      ))}

      {opening && (
        <group position={[openingCenter, 0, 0.015]}>
          {isDoor ? (
            <>
              <mesh position={[0, opening.height / 2, 0]}>
                <boxGeometry args={[openingWidth, opening.height, 0.055]} />
                <meshStandardMaterial
                  color={opening.color}
                  transparent={opening.material !== 'wood'}
                  opacity={opening.material === 'wood' ? 1 : 0.4}
                />
              </mesh>

              {[-openingWidth / 2, openingWidth / 2].map((x, i) => (
                <mesh key={i} position={[x, opening.height / 2, 0.04]}>
                  <boxGeometry args={[0.07, opening.height, 0.1]} />
                  <meshStandardMaterial color={frameColor} />
                </mesh>
              ))}

              <mesh position={[0, opening.height, 0.04]}>
                <boxGeometry args={[openingWidth, 0.07, 0.1]} />
                <meshStandardMaterial color={frameColor} />
              </mesh>

              {opening.type === 'double' && (
                <mesh position={[0, opening.height / 2, 0.06]}>
                  <boxGeometry args={[0.035, opening.height, 0.08]} />
                  <meshStandardMaterial color={frameColor} />
                </mesh>
              )}
              {['sliding', 'french', 'folding', 'automatic'].includes(opening.type) && (
                <mesh position={[0, opening.height / 2, 0.065]}>
                  <boxGeometry args={[0.045, opening.height, 0.085]} />
                  <meshStandardMaterial color={frameColor} metalness={0.25} />
                </mesh>
              )}
              {opening.type === 'roller' && Array.from({ length: 8 }, (_, index) => (
                <mesh key={`slat-${index}`} position={[0, 0.18 + index * (opening.height / 8), 0.07]}>
                  <boxGeometry args={[openingWidth - 0.08, 0.035, 0.09]} />
                  <meshStandardMaterial color={frameColor} metalness={0.35} />
                </mesh>
              ))}
            </>
          ) : (
            <>
              <mesh
                position={[
                  0,
                  opening.sillHeight + opening.height / 2,
                  0,
                ]}
              >
                <boxGeometry args={[openingWidth, opening.height, 0.045]} />
                <meshStandardMaterial
                  color={
                    opening.glassStyle === 'tinted'
                      ? '#6E8999'
                      : '#A8D3E2'
                  }
                  transparent
                  opacity={opening.glassStyle === 'frosted' ? 0.72 : 0.42}
                  roughness={0.12}
                />
              </mesh>

              {[opening.sillHeight, opening.sillHeight + opening.height].map(
                (y, i) => (
                  <mesh key={i} position={[0, y, 0.04]}>
                    <boxGeometry args={[openingWidth + 0.12, 0.08, 0.1]} />
                    <meshStandardMaterial color={frameColor} />
                  </mesh>
                )
              )}

              {[-openingWidth / 2, openingWidth / 2].map((x, i) => (
                <mesh
                  key={i}
                  position={[
                    x,
                    opening.sillHeight + opening.height / 2,
                    0.04,
                  ]}
                >
                  <boxGeometry args={[0.07, opening.height, 0.1]} />
                  <meshStandardMaterial color={frameColor} />
                </mesh>
              ))}
              {['sliding', 'casement', 'bay'].includes(opening.type) && (
                <mesh position={[0, opening.sillHeight + opening.height / 2, 0.055]}>
                  <boxGeometry args={[0.045, opening.height, 0.09]} />
                  <meshStandardMaterial color={frameColor} />
                </mesh>
              )}
              {opening.type === 'louvre' && Array.from({ length: 5 }, (_, index) => (
                <mesh key={`louvre-${index}`} position={[0, opening.sillHeight + 0.15 + index * (opening.height / 5), 0.06]} rotation={[0, 0, -0.12]}>
                  <boxGeometry args={[openingWidth - 0.12, 0.035, 0.08]} />
                  <meshStandardMaterial color={frameColor} />
                </mesh>
              ))}
            </>
          )}
        </group>
      )}
    </group>
  )
}

function FurnitureModel({
  item,
  selected,
  draggingId,
  width,
  length,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
  onRotate,
}) {
  const color = item.color || furnitureColors[item.type] || '#C6A15B'

  const handleDown = e => {
    e.stopPropagation()
    onSelect(item.id)
    onDragStart(item.id, e.button === 2 ? 'rotate' : 'move')
  }

  const handleMove = e => {
    if (draggingId?.id !== item.id) return
    e.stopPropagation()

    if (draggingId.mode === 'rotate') {
      const dx = e.nativeEvent?.movementX || 0
      if (dx) onRotate(item.id, dx * 0.8)
    } else {
      const plane = new Plane(new Vector3(0, 1, 0), 0)
      const point = new Vector3()

      if (e.ray.intersectPlane(plane, point)) {
        onDragMove(
          item.id,
          point.x + width / 2,
          point.z + length / 2
        )
      }
    }
  }

  const common = {
    castShadow: true,
    receiveShadow: true,
  }

  return (
    <group
      position={[
        item.x - width / 2,
        0,
        item.z - length / 2,
      ]}
      scale={[(item.size || 1) * (item.itemWidth || 1), (item.size || 1) * (item.itemHeight || 1), (item.size || 1) * (item.itemDepth || 1)]}
      rotation={[0, (item.rotation || 0) * Math.PI / 180, 0]}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={e => {
        e.stopPropagation()
        onDragEnd()
      }}
      onPointerCancel={onDragEnd}
      onContextMenu={e => e.stopPropagation()}
      onPointerOver={() => {
        document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      {item.type === 'table' && (
        <>
          <mesh position={[0, 0.85, 0]} {...common}>
            <boxGeometry args={[1.25, 0.12, 0.9]} />
            <meshStandardMaterial color={selected ? '#E9DDCA' : color} />
          </mesh>

          {[[-0.48, 0.4, -0.32], [0.48, 0.4, -0.32], [-0.48, 0.4, 0.32], [0.48, 0.4, 0.32]].map((p, i) => (
            <mesh key={i} position={p} {...common}>
              <boxGeometry args={[0.09, 0.8, 0.09]} />
              <meshStandardMaterial color="#482B50" />
            </mesh>
          ))}
        </>
      )}

      {item.type === 'chair' && (
        <>
          <mesh position={[0, 0.48, 0]} {...common}>
            <boxGeometry args={[0.65, 0.12, 0.65]} />
            <meshStandardMaterial color={selected ? '#E9DDCA' : color} />
          </mesh>

          <mesh position={[0, 0.95, -0.27]} {...common}>
            <boxGeometry args={[0.65, 0.85, 0.1]} />
            <meshStandardMaterial color={color} />
          </mesh>

          {[[-0.23, 0.22, -0.22], [0.23, 0.22, -0.22], [-0.23, 0.22, 0.22], [0.23, 0.22, 0.22]].map((p, i) => (
            <mesh key={i} position={p} {...common}>
              <boxGeometry args={[0.07, 0.45, 0.07]} />
              <meshStandardMaterial color="#482B50" />
            </mesh>
          ))}
        </>
      )}

      {item.type === 'counter' && (
        <mesh position={[0, 0.6, 0]} {...common}>
          <boxGeometry args={[2.2, 1.2, 0.85]} />
          <meshStandardMaterial color={selected ? '#E9DDCA' : color} />
        </mesh>
      )}

      {item.type === 'sofa' && (
        <>
          <mesh position={[0, 0.45, 0]} {...common}>
            <boxGeometry args={[1.9, 0.55, 0.85]} />
            <meshStandardMaterial color={selected ? '#E9DDCA' : color} />
          </mesh>

          <mesh position={[0, 0.95, -0.34]} {...common}>
            <boxGeometry args={[1.9, 0.85, 0.18]} />
            <meshStandardMaterial color={color} />
          </mesh>

          {[-0.88, 0.88].map(x => (
            <mesh key={x} position={[x, 0.72, 0]} {...common}>
              <boxGeometry args={[0.18, 0.75, 0.85]} />
              <meshStandardMaterial color={color} />
            </mesh>
          ))}
        </>
      )}

      {['desk', 'rack', 'computer', 'screen', 'toilet', 'basin', 'vehicle', 'trolley', 'appliance', 'safety', 'partition', 'bin', 'equipment', 'door'].includes(item.type) && (
        <group>
          {(item.type === 'desk' || item.type === 'counter') && <>
            <mesh position={[0, 0.72, 0]} {...common}><boxGeometry args={[1.6, 0.12, 0.85]} /><meshStandardMaterial color={color} /></mesh>
            {[[-0.68, 0.35, -0.32], [0.68, 0.35, -0.32], [-0.68, 0.35, 0.32], [0.68, 0.35, 0.32]].map((p, i) => <mesh key={i} position={p} {...common}><boxGeometry args={[0.08, 0.7, 0.08]} /><meshStandardMaterial color="#482B50" /></mesh>)}
          </>}
          {item.type === 'rack' && <>
            <mesh position={[0, 0.9, 0]} {...common}><boxGeometry args={[1.45, 1.8, 0.65]} /><meshStandardMaterial color={color} wireframe /></mesh>
            {[0.35, 0.85, 1.35].map(y => <mesh key={y} position={[0, y, 0]} {...common}><boxGeometry args={[1.45, 0.06, 0.65]} /><meshStandardMaterial color={color} /></mesh>)}
          </>}
          {(item.type === 'computer' || item.type === 'screen') && <>
            <mesh position={[0, 0.9, 0]} {...common}><boxGeometry args={[1.05, 0.68, 0.08]} /><meshStandardMaterial color="#252A31" /></mesh>
            <mesh position={[0, 0.9, 0.05]}><boxGeometry args={[0.94, 0.55, 0.015]} /><meshStandardMaterial color="#8FC7D8" emissive="#294C59" /></mesh>
            <mesh position={[0, 0.48, 0]}><boxGeometry args={[0.12, 0.22, 0.12]} /><meshStandardMaterial color="#777" /></mesh>
            <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.55, 0.04, 0.28]} /><meshStandardMaterial color="#777" /></mesh>
          </>}
          {item.type === 'toilet' && <>
            <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.3, 0.34, 0.4, 24]} /><meshStandardMaterial color="#F8F4EF" /></mesh>
            <mesh position={[0, 0.42, 0.08]}><torusGeometry args={[0.28, 0.07, 12, 24]} /><meshStandardMaterial color="#F8F4EF" /></mesh>
            <mesh position={[0, 0.65, -0.28]}><boxGeometry args={[0.58, 0.5, 0.18]} /><meshStandardMaterial color="#F8F4EF" /></mesh>
          </>}
          {item.type === 'basin' && <>
            <mesh position={[0, 0.75, 0]}><sphereGeometry args={[0.48, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#F8F4EF" /></mesh>
            <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.12, 0.16, 0.75, 16]} /><meshStandardMaterial color="#F8F4EF" /></mesh>
          </>}
          {item.type === 'vehicle' && <>
            <mesh position={[0, 0.48, 0]}><boxGeometry args={[1.45, 0.65, 2.6]} /><meshStandardMaterial color={color} /></mesh>
            <mesh position={[0, 0.88, -0.2]}><boxGeometry args={[1.12, 0.42, 1.25]} /><meshStandardMaterial color="#A8D3E2" /></mesh>
            {[[-0.76, 0.28, -0.8], [0.76, 0.28, -0.8], [-0.76, 0.28, 0.8], [0.76, 0.28, 0.8]].map((p, i) => <mesh key={i} position={p} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.12, 16]} /><meshStandardMaterial color="#242424" /></mesh>)}
          </>}
          {item.type === 'trolley' && <>
            <mesh position={[0, 0.65, 0]}><boxGeometry args={[1.1, 0.12, 0.75]} /><meshStandardMaterial color={color} metalness={0.4} /></mesh>
            {[[-0.42, 0.22, -0.27], [0.42, 0.22, -0.27], [-0.42, 0.22, 0.27], [0.42, 0.22, 0.27]].map((p, i) => <mesh key={i} position={p} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 0.08, 12]} /><meshStandardMaterial color="#333" /></mesh>)}
          </>}
          {item.type === 'appliance' && <>
            <mesh position={[0, 0.65, 0]} {...common}><boxGeometry args={[1.05, 1.3, 0.8]} /><meshStandardMaterial color={color} metalness={0.35} /></mesh>
            <mesh position={[0, 0.72, 0.42]}><boxGeometry args={[0.72, 0.48, 0.025]} /><meshStandardMaterial color="#A8D3E2" /></mesh>
          </>}
          {item.type === 'safety' && <>
            <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.24, 0.24, 1.05, 20]} /><meshStandardMaterial color="#B83C36" /></mesh>
            <mesh position={[0, 1.1, 0]}><torusGeometry args={[0.18, 0.06, 8, 16]} /><meshStandardMaterial color="#C6A15B" /></mesh>
          </>}
          {item.type === 'partition' && <mesh position={[0, 0.85, 0]}><boxGeometry args={[1.7, 1.7, 0.1]} /><meshStandardMaterial color={color} transparent opacity={0.78} /></mesh>}
          {item.type === 'bin' && <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.32, 0.26, 0.84, 20]} /><meshStandardMaterial color={color} /></mesh>}
          {(item.type === 'equipment' || item.type === 'door') && <mesh position={[0, 0.55, 0]} {...common}><boxGeometry args={[1.1, 1.1, 0.65]} /><meshStandardMaterial color={color} /></mesh>}
        </group>
      )}

      {!['table', 'chair', 'counter', 'sofa', 'desk', 'rack', 'computer', 'screen', 'toilet', 'basin', 'vehicle', 'trolley', 'appliance', 'safety', 'partition', 'bin', 'equipment', 'door'].includes(item.type) && (
        item.type === 'plant' ? (
          <>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.28, 0.22, 0.42, 16]} />
              <meshStandardMaterial color="#A87950" />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
              <sphereGeometry args={[0.48, 16, 12]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </>
        ) : item.type === 'lamp' ? (
          <>
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.045, 0.06, 1.6, 12]} />
              <meshStandardMaterial color="#C6A15B" />
            </mesh>
            <mesh position={[0, 1.65, 0]}>
              <coneGeometry args={[0.32, 0.42, 16]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </>
        ) : (
          <mesh
            position={[0, item.type === 'barstool' ? 0.65 : 0.55, 0]}
            {...common}
          >
            <boxGeometry
              args={[
                item.type === 'reception' ? 1.8 :
                item.type === 'shelf' ? 1.3 : 1.1,
                item.type === 'shelf' ? 1.6 : 1,
                item.type === 'booth' ? 1 : 0.65,
              ]}
            />
            <meshStandardMaterial
              color={selected ? '#E9DDCA' : color}
              roughness={item.material === 'metal' ? 0.35 : 0.8}
              metalness={item.material === 'metal' ? 0.55 : 0}
            />
          </mesh>
        )
      )}

      <Html
        position={[0, 2.15, 0]}
        center
        distanceFactor={9}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div className="designer-3d-object-label">
          {item.catalogName || item.name || 'Object'}
        </div>
      </Html>

      {selected && (
        <mesh
          position={[0, 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.85, 0.95, 32]} />
          <meshBasicMaterial color="#C6A15B" side={2} />
        </mesh>
      )}
    </group>
  )
}

function CafeScene(props) {
  const {
    furniture,
    selectedId,
    draggingId,
    width,
    length,
    wallHeight,
    walls,
    wallStyles,
    floorStyle,
    doors,
    windows,
  } = props

  return (
    <>
      <color attach="background" args={['#E9DDCA']} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[8, 12, 8]} intensity={2} castShadow />

      <CafeControls enabled={!draggingId} preset={props.cameraPreset} width={width} length={length} />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.06, 0]}
        receiveShadow
        onClick={() => props.onSelect(null)}
      >
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial
          color={floorStyle.color}
          roughness={floorStyle.material === 'marble' ? 0.22 : 0.82}
        />
      </mesh>

      <gridHelper
        args={[
          Math.max(width, length),
          Math.max(width, length) * 2,
          '#99877D',
          '#D2C4B4',
        ]}
        position={[0, 0.01, 0]}
      />

      {wallNames.map(side => (
        walls[side] && (
          <WallWithOpening
            key={side}
            side={side}
            width={width}
            length={length}
            height={wallHeight}
            color={wallStyles[side]?.color || '#482B50'}
            design={wallStyles[side]?.design || 'paint'}
            doors={doors.filter(d => d.wall === side)}
            windows={windows.filter(w => w.wall === side)}
          />
        )
      ))}

      {/* Open-top 3D preview: ceiling settings are saved, but the cover is intentionally hidden. */}

      {furniture.map(item => (
        <FurnitureModel
          key={item.id}
          item={item}
          selected={selectedId === item.id}
          draggingId={draggingId}
          width={width}
          length={length}
          onSelect={props.onSelect}
          onDragStart={props.onDragStart}
          onDragMove={props.onDragMove}
          onDragEnd={props.onDragEnd}
          onRotate={props.onRotate}
        />
      ))}
    </>
  )
}


const getCatalogModelType = (label) => {
  const value = label.toLowerCase()
  if (/chair|stool|bench|seat|recliner|sofa|seating|waiting area/.test(value)) return /sofa|recliner|lounge/.test(value) ? 'sofa' : 'chair'
  if (/table|desk|workbench|counter|podium|workstation|console|dining/.test(value)) return /counter/.test(value) ? 'counter' : /desk|workbench|workstation|console/.test(value) ? 'desk' : 'table'
  if (/rack|shelf|shelving|cabinet|locker|cupboard|credenza|drawer|crate|bin|cage/.test(value)) return /bin|basket|crate/.test(value) ? 'bin' : 'rack'
  if (/toilet|urinal/.test(value)) return 'toilet'
  if (/basin|sink|wash/.test(value)) return 'basin'
  if (/parking|vehicle|car |two wheeler|bicycle|forklift/.test(value)) return 'vehicle'
  if (/cctv|camera|monitor wall|video wall|display screen|television|screen|projector/.test(value)) return 'screen'
  if (/computer|server|router|switch|ups|network|wi-?fi|internet|terminal|printer|scanner|pos|kiosk|phone|telephone|speakerphone|recorder|alarm panel|access control/.test(value)) return 'computer'
  if (/fire|hydrant|extinguisher|safety|alarm|detector|emergency|first aid/.test(value)) return 'safety'
  if (/trolley|cart|truck|hand truck|pallet jack|conveyor|wheelie/.test(value)) return 'trolley'
  if (/kitchen|cooking|machine|compressor|scrubber|washer|drill|cnc|welder|baler|compactor|scale|heater|microwave|refrigerator|purifier|coffee|toaster|fan|pump|dispenser/.test(value)) return 'appliance'
  if (/partition|panel|barrier|gate|turnstile|bollard|rail|screen/.test(value)) return 'partition'
  if (/plant|garden|tree|planter|pot|fountain|pergola|gazebo/.test(value)) return 'plant'
  if (/lamp|light|spotlight/.test(value)) return 'lamp'
  if (/door/.test(value)) return 'door'
  return 'equipment'
}

function FurnitureThumbnail({ item }) {
  const model = item.modelType || item.type || 'equipment'
  const fill = item.color || '#C6A15B'
  return (
    <svg className="designer-item-illustration" viewBox="0 0 100 74" role="img" aria-label={`${item.name} top view`}>
      <ellipse cx="50" cy="65" rx="35" ry="5" fill="rgba(38,21,47,.12)" />
      {model === 'chair' && <><rect x="28" y="24" width="44" height="34" rx="8" fill={fill} stroke="#482B50" strokeWidth="3"/><rect x="32" y="8" width="36" height="20" rx="6" fill={fill} stroke="#482B50" strokeWidth="3"/><path d="M35 58v7M65 58v7" stroke="#482B50" strokeWidth="4"/></>}
      {model === 'sofa' && <><rect x="10" y="17" width="80" height="43" rx="12" fill={fill} stroke="#482B50" strokeWidth="3"/><rect x="17" y="24" width="66" height="27" rx="8" fill="#F8F4EF" opacity=".38"/><path d="M50 24v27" stroke="#482B50" strokeWidth="2" opacity=".5"/></>}
      {model === 'table' && <><rect x="17" y="12" width="66" height="50" rx="9" fill={fill} stroke="#482B50" strokeWidth="3"/><circle cx="50" cy="37" r="8" fill="#F8F4EF" opacity=".45"/></>}
      {(model === 'counter' || model === 'desk') && <><rect x="9" y="13" width="82" height="49" rx="5" fill={fill} stroke="#482B50" strokeWidth="3"/><rect x="17" y="21" width="66" height="8" rx="2" fill="#F8F4EF" opacity=".5"/><path d="M20 62v5M80 62v5" stroke="#482B50" strokeWidth="4"/></>}
      {model === 'rack' && <><rect x="13" y="9" width="74" height="55" rx="4" fill={fill} stroke="#482B50" strokeWidth="3"/><path d="M16 27h68M16 45h68M36 12v49M62 12v49" stroke="#F8F4EF" strokeWidth="3"/></>}
      {model === 'toilet' && <><rect x="27" y="8" width="46" height="17" rx="4" fill={fill} stroke="#482B50" strokeWidth="3"/><ellipse cx="50" cy="45" rx="22" ry="23" fill="#F8F4EF" stroke="#482B50" strokeWidth="3"/><ellipse cx="50" cy="45" rx="10" ry="12" fill="#A8D3E2"/></>}
      {model === 'basin' && <><ellipse cx="50" cy="38" rx="34" ry="25" fill="#F8F4EF" stroke="#482B50" strokeWidth="3"/><ellipse cx="50" cy="40" rx="13" ry="9" fill="#A8D3E2" stroke="#482B50" strokeWidth="2"/><path d="M50 8v10" stroke="#C6A15B" strokeWidth="5"/></>}
      {model === 'vehicle' && <><rect x="24" y="6" width="52" height="62" rx="13" fill={fill} stroke="#482B50" strokeWidth="3"/><rect x="31" y="17" width="38" height="20" rx="6" fill="#A8D3E2"/><rect x="31" y="43" width="38" height="15" rx="5" fill="#F8F4EF" opacity=".45"/><path d="M19 20h5M76 20h5M19 54h5M76 54h5" stroke="#482B50" strokeWidth="5"/></>}
      {(model === 'screen' || model === 'computer') && <><rect x="10" y="9" width="80" height="48" rx="5" fill="#482B50"/><rect x="16" y="15" width="68" height="35" rx="3" fill="#A8D3E2"/><path d="M50 57v8M35 66h30" stroke="#C6A15B" strokeWidth="4"/></>}
      {model === 'plant' && <><circle cx="50" cy="37" r="24" fill="#727653" stroke="#482B50" strokeWidth="3"/><path d="M50 15v44M27 37h46M34 21l32 32M66 21L34 53" stroke="#D8E0C2" strokeWidth="3"/><path d="M35 57h30l-5 10H40z" fill="#A87950"/></>}
      {model === 'lamp' && <><circle cx="50" cy="40" r="23" fill="#C6A15B" stroke="#482B50" strokeWidth="3"/><circle cx="50" cy="40" r="8" fill="#FFF2C8"/><path d="M50 8v10" stroke="#482B50" strokeWidth="4"/></>}
      {!['chair','sofa','table','counter','desk','rack','toilet','basin','vehicle','screen','computer','plant','lamp'].includes(model) && <><rect x="14" y="10" width="72" height="54" rx="9" fill={fill} stroke="#482B50" strokeWidth="3"/><path d="M24 24h52M24 38h35M24 51h44" stroke="#F8F4EF" strokeWidth="4" opacity=".8"/></>}
    </svg>
  )
}

function RoomVariantPicker({ title, options, selected, onSelect }) {
  return (
    <div className="designer-variant-grid" aria-label={`${title} options`}>
      {options.map(([label, value, color, preview]) => (
        <button type="button" key={value} className={`designer-variant-card ${selected === value ? 'active' : ''}`} onClick={() => onSelect(value, color)}>
          <span className="designer-variant-preview" style={{ background: preview }} />
          <span className="designer-variant-label">{label}</span>
        </button>
      ))}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="designer-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

function BusinessDesigner() {
  const savedDesign = useMemo(() => getSavedDesign(), [])

  const [view, setView] = useState('2d')
  const [saved, setSaved] = useState(Boolean(savedDesign))
  const [savedMessage, setSavedMessage] = useState(
    savedDesign ? 'Saved design loaded from this browser.' : ''
  )
  const [cameraPreset, setCameraPreset] = useState(savedDesign?.cameraPreset || 'orbit')
  const [activeFacility, setActiveFacility] = useState(savedDesign?.activeFacility || '')
  const [width, setWidth] = useState(savedDesign?.width ?? 10)
  const [length, setLength] = useState(savedDesign?.length ?? 8)
  const [wallHeight, setWallHeight] = useState(savedDesign?.wallHeight ?? 3)

  const [walls, setWalls] = useState(
    savedDesign?.walls ?? {
      front: true,
      back: true,
      left: true,
      right: true,
    }
  )

  const [wallStyles, setWallStyles] = useState(
    savedDesign?.wallStyles ?? {
      front: { ...defaultWallStyle },
      back: { ...defaultWallStyle },
      left: { ...defaultWallStyle },
      right: { ...defaultWallStyle },
    }
  )

  const [floorStyle, setFloorStyle] = useState(
    savedDesign?.floorStyle ?? {
      material: 'marble',
      color: floorPresets.marble,
    }
  )

  const [ceilingStyle, setCeilingStyle] = useState(
    savedDesign?.ceilingStyle ?? {
      material: 'plain',
      color: ceilingPresets.plain,
    }
  )

  const [doors, setDoors] = useState(
    savedDesign?.doors ?? [createDoor('front')]
  )

  const [windows, setWindows] = useState(
    savedDesign?.windows ?? [createWindow('right')]
  )

  const [furniture, setFurniture] = useState(
    savedDesign?.furniture ?? initialFurniture
  )

  const [selectedFacilities, setSelectedFacilities] = useState(
    savedDesign?.selectedFacilities ?? []
  )
  const [facilitySettings, setFacilitySettings] = useState(
    savedDesign?.facilitySettings ?? {}
  )
  const [businessRequirements, setBusinessRequirements] = useState([])
  const [businessProfileFacilities, setBusinessProfileFacilities] = useState([])
  const [isFurnitureLibraryExpanded, setIsFurnitureLibraryExpanded] = useState(true)
  const [isRequirementsExpanded, setIsRequirementsExpanded] = useState(true)
  const [isFacilitiesExpanded, setIsFacilitiesExpanded] = useState(true)

  // Business Profile is backend-backed; load its selected facilities here.
  useEffect(() => {
    let active = true
    getBusinessProfile()
      .then(profile => {
        if (!active) return
        const profileSelections = Array.isArray(profile?.facilities) ? profile.facilities : []
        const requirements = getProfileSelections(profileSelections, 'Requirement')
        const profileFacilities = getProfileSelections(profileSelections, 'Facility')
        setBusinessRequirements(requirements)
        setBusinessProfileFacilities(profileFacilities)
        setSelectedFacilities(profileFacilities)
        setActiveFacility(current => profileFacilities.includes(current) ? current : (profileFacilities[0] || ''))
        setFurniture(current => current.map(item => ({
          ...item,
          facility: item.facility || profileFacilities[0] || '',
        })))
        setFacilitySettings(current => {
          const next = {}
          profileFacilities.forEach(facility => {
            next[facility] = createFacilitySettings(facility, current[facility] || savedDesign?.facilitySettings?.[facility] || {})
          })
          return next
        })
      })
      .catch(error => {
        console.error('Unable to load Business Profile facilities:', error)
      })
    return () => { active = false }
  }, [savedDesign?.facilitySettings])

  // Restore the latest backend design when this browser has no local design.
  
// Always restore the latest saved design from the backend.
useEffect(() => {
  let active = true

  const loadBackendDesign = async () => {
    try {
      const token = localStorage.getItem('planora_token')

      if (!token) return

      const response = await getBusinessDesigns()

      const designs = Array.isArray(response)
        ? response
        : (response?.results || [])

      if (!active || designs.length === 0) return

      // Select the most recently updated design.
      const latest = [...designs].sort(
        (a, b) =>
          new Date(b.updated_at).getTime() -
          new Date(a.updated_at).getTime()
      )[0]

      const room = latest.room_structure || {}
      const design2D = latest.design_2d || {}
      const design3D = latest.design_3d || {}

      const restoredFurniture = Array.isArray(latest.furniture_items)
        ? latest.furniture_items
        : []

      const restoredFacilities = normalizeSelectedFacilities(latest.selected_facilities)

      const restored = {
        width: design3D.width ?? room.width ?? design2D.width ?? 10,
        length: design3D.length ?? room.length ?? design2D.length ?? 8,
        wallHeight: design3D.wallHeight ?? room.wallHeight ?? 3,
        walls: design3D.walls ?? room.walls ?? design2D.walls,
        wallStyles: design3D.wallStyles ?? room.wallStyles ?? design2D.wallStyles,
        floorStyle: design3D.floorStyle ?? room.floorStyle,
        ceilingStyle: design3D.ceilingStyle ?? room.ceilingStyle,
        doors: design3D.doors ?? room.doors,
        windows: design3D.windows ?? room.windows,
        furniture: restoredFurniture,
        selectedFacilities: restoredFacilities,
        facilitySettings: room.facilitySettings || {},
        activeFacility: design2D.activeFacility || restoredFacilities[0] || '',
        cameraPreset: design3D.cameraPreset || 'orbit',
        roomVariants: room.roomVariants || {},
        backendDesignId: latest.id,
        updatedAt: latest.updated_at,
      }

      if (!active) return

      backendDesignRestoredRef.current = true

      setWidth(restored.width)
      setLength(restored.length)
      setWallHeight(restored.wallHeight)

      if (restored.walls) setWalls(restored.walls)
      if (restored.wallStyles) setWallStyles(restored.wallStyles)
      if (restored.floorStyle) setFloorStyle(restored.floorStyle)
      if (restored.ceilingStyle) setCeilingStyle(restored.ceilingStyle)
      if (restored.doors) setDoors(restored.doors)
      if (restored.windows) setWindows(restored.windows)

      setFurniture(restoredFurniture)
      setSelectedFacilities(restoredFacilities)
      setFacilitySettings(restored.facilitySettings)
      setActiveFacility(restored.activeFacility)
      setCameraPreset(restored.cameraPreset)

      localStorage.setItem(
        DESIGN_STORAGE_KEY,
        JSON.stringify(restored)
      )

      setSaved(true)
      setSavedMessage('Latest saved design loaded from your account.')

      console.log('Latest Business Design restored:', latest)
    } catch (error) {
      console.error('Unable to load backend Business Design:', error)
    }
  }

  loadBackendDesign()

  return () => {
    active = false
  }
}, [])


  const [selectedId, setSelectedId] = useState(null)
  const [activePanel, setActivePanel] = useState('walls')
  const [draggingId, setDraggingId] = useState(null)
  const [dragging2DId, setDragging2DId] = useState(null)
  const [rotating2DId, setRotating2DId] = useState(null)
  


  const roomRef = useRef(null)
  const rotateStartRef = useRef(null)


  const selectedFurniture = useMemo(
    () => furniture.find(item => item.id === selectedId),
    [furniture, selectedId]
  )

  const visibleFurniture = furniture

  // Ignore the initial render; only mark the design unsaved after a real edit.
  const hasMountedRef = useRef(false)
  const backendDesignRestoredRef = useRef(false)
useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }

    if (backendDesignRestoredRef.current) {
      setSaved(true)
      setSavedMessage('Saved design loaded from your account.')
      window.requestAnimationFrame(() => {
        backendDesignRestoredRef.current = false
      })
      return
    }

    setSaved(false)
    setSavedMessage('')
  }, [
    width,
    length,
    wallHeight,
    walls,
    wallStyles,
    floorStyle,
    ceilingStyle,
    doors,
    windows,
    furniture,
    selectedFacilities,
    facilitySettings,
    activeFacility,
    cameraPreset,
  ])

  
const handleSaveDesign = async () => {
  const designData = {
    width,
    length,
    wallHeight,
    walls,
    wallStyles,
    floorStyle,
    ceilingStyle,
    doors,
    windows,
    furniture,
    selectedFacilities,
    facilitySettings,
    activeFacility,
    cameraPreset,
    roomVariants: ROOM_VARIANTS,
    updatedAt: new Date().toISOString(),
  }

  try {
    const existingLocalData = JSON.parse(
      localStorage.getItem(DESIGN_STORAGE_KEY) || 'null'
    )
    const existingBackendId = existingLocalData?.backendDesignId || null

    // Save locally first
    localStorage.setItem(
      DESIGN_STORAGE_KEY,
      JSON.stringify({
        ...designData,
        backendDesignId: existingBackendId,
      })
    )

    // Prepare backend payload
    const backendPayload = {
      design_name: 'My Business Design',
      business_name: '',

      selected_facilities: selectedFacilities,

      room_structure: {
        width,
        length,
        wallHeight,
        walls,
        wallStyles,
        floorStyle,
        ceilingStyle,
        doors,
        windows,
        roomVariants: ROOM_VARIANTS,
        facilitySettings,
      },

      furniture_items: furniture,

      design_2d: {
        width,
        length,
        walls,
        wallStyles,
        furniture,
        selectedFacilities,
        activeFacility,
      },

      design_3d: {
        width,
        length,
        wallHeight,
        walls,
        wallStyles,
        floorStyle,
        ceilingStyle,
        doors,
        windows,
        furniture,
        cameraPreset,
      },

      report_data: {
        design_name: 'My Business Design',
        updatedAt: designData.updatedAt,
      },
    }

    let response

    if (existingBackendId) {
      response = await updateBusinessDesign(
        existingBackendId,
        backendPayload
      )
    } else {
      response = await createBusinessDesign(backendPayload)
    }

    // Store backend ID for future updates
    designData.backendDesignId = response.id

    localStorage.setItem(
      DESIGN_STORAGE_KEY,
      JSON.stringify(designData)
    )

    setSaved(true)
    setSavedMessage('Your design is saved successfully.')

    console.log('Business Design saved:', response)

  } catch (error) {
    console.error('Business Design save error:', error)

    setSaved(false)
    setSavedMessage(
      `Saved locally, but backend sync failed: ${error.message}`
    )
  }
}


  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setFurniture(current =>
        current.map(item => ({
          ...item,
          x: clamp(item.x, 0.5, width - 0.5),
          z: clamp(item.z, 0.5, length - 0.5),
        }))
      )
    })

    return () => {
      cancelled = true
    }
  }, [width, length])

  const addFurniture = (type, x = width / 2, z = length / 2, catalogItem = null) => {
    const option = furnitureOptions.find(item => item.type === type)
    const modelType = catalogItem?.modelType || type
    const item = {
      id: makeId(),
      type: modelType,
      modelType,
      catalogId: catalogItem?.catalogId || null,
      catalogName: catalogItem?.name || null,
      facility: catalogItem?.facility || activeFacility || '',
      name: catalogItem?.name || option?.label || 'Furniture',
      x: clamp(x, 0.5, width - 0.5),
      z: clamp(z, 0.5, length - 0.5),
      rotation: 0,
      color: catalogItem?.color || furnitureColors[modelType] || '#C6A15B',
      material: 'wood',
      size: 1,
      itemWidth: catalogItem?.itemWidth || 1.2,
      itemDepth: catalogItem?.itemDepth || 0.9,
      itemHeight: catalogItem?.itemHeight || 1,
    }

    setFurniture(current => [...current, item])
    setSelectedId(item.id)
    setActivePanel('furniture')
  }

  const updateFurniturePosition = (id, x, z) => {
    setFurniture(current =>
      current.map(item =>
        item.id === id
          ? {
              ...item,
              x: clamp(x, 0.4, width - 0.4),
              z: clamp(z, 0.4, length - 0.4),
            }
          : item
      )
    )
  }

  const updateRotation = (id, rotation) => {
    setFurniture(current =>
      current.map(item =>
        item.id === id
          ? {
              ...item,
              rotation: ((rotation % 360) + 360) % 360,
            }
          : item
      )
    )
  }

  const updateSelectedItem = (key, value) => {
    setFurniture(current =>
      current.map(item =>
        item.id === selectedId
          ? { ...item, [key]: value }
          : item
      )
    )
  }

  const removeSelected = () => {
    setFurniture(current =>
      current.filter(item => item.id !== selectedId)
    )
    setSelectedId(null)
  }

  const duplicateSelected = () => {
    if (!selectedFurniture) return

    const copy = {
      ...selectedFurniture,
      id: makeId(),
      name: `${selectedFurniture.name} Copy`,
      x: clamp(selectedFurniture.x + 0.7, 0.4, width - 0.4),
      z: clamp(selectedFurniture.z + 0.7, 0.4, length - 0.4),
    }

    setFurniture(current => [...current, copy])
    setSelectedId(copy.id)
  }

  const resetLayout = () => {
    setFurniture(initialFurniture)
    setSelectedId(null)
    setDraggingId(null)
    setDragging2DId(null)
    setRotating2DId(null)

    setWidth(10)
    setLength(8)
    setWallHeight(3)

    setWalls({
      front: true,
      back: true,
      left: true,
      right: true,
    })

    setWallStyles({
      front: { ...defaultWallStyle },
      back: { ...defaultWallStyle },
      left: { ...defaultWallStyle },
      right: { ...defaultWallStyle },
    })

    setFloorStyle({
      material: 'marble',
      color: floorPresets.marble,
    })

    setCeilingStyle({
      material: 'plain',
      color: ceilingPresets.plain,
    })

    setDoors([createDoor('front')])
    setWindows([createWindow('right')])
    setActivePanel('walls')
  }

  const getRoomCoordinates = (clientX, clientY) => {
    const rect = roomRef.current.getBoundingClientRect()

    return {
      x: ((clientX - rect.left) / rect.width) * width,
      z: ((clientY - rect.top) / rect.height) * length,
    }
  }

  const handlePaletteDragStart = (event, option) => {
    event.dataTransfer.setData('application/planora-furniture', JSON.stringify(option))
    event.dataTransfer.effectAllowed = 'copy'
  }

  const handleRoomDrop = event => {
    event.preventDefault()

    const payload = event.dataTransfer.getData('application/planora-furniture')
    if (!payload) return

    const { x, z } = getRoomCoordinates(event.clientX, event.clientY)
    try {
      const option = JSON.parse(payload)
      if (option?.catalogId) {
        addFurniture(option.modelType, x, z, option)
        return
      }
      if (furnitureOptions.some(item => item.type === option?.type)) {
        addFurniture(option.type, x, z)
      }
    } catch {
      if (furnitureOptions.some(item => item.type === payload)) addFurniture(payload, x, z)
    }
  }

  const handle2DMove = (event, id) => {
    if (dragging2DId === id) {
      const { x, z } = getRoomCoordinates(
        event.clientX,
        event.clientY
      )
      updateFurniturePosition(id, x, z)
    }

    if (rotating2DId === id && rotateStartRef.current) {
      const rect = roomRef.current.getBoundingClientRect()
      const item = furniture.find(f => f.id === id)

      if (!item) return

      const cx = rect.left + (item.x / width) * rect.width
      const cy = rect.top + (item.z / length) * rect.height

      const angle =
        Math.atan2(event.clientY - cy, event.clientX - cx) *
        180 / Math.PI

      updateRotation(
        id,
        rotateStartRef.current.rotation +
          angle -
          rotateStartRef.current.pointerAngle
      )
    }
  }

  const handle2DUp = () => {
    setDragging2DId(null)
    setRotating2DId(null)
    rotateStartRef.current = null
  }

  const start2DRotation = (event, item) => {
    event.preventDefault()
    event.stopPropagation()

    setSelectedId(item.id)
    setActivePanel('furniture')
    setRotating2DId(item.id)
    setDragging2DId(null)

    const rect = roomRef.current.getBoundingClientRect()
    const cx = rect.left + (item.x / width) * rect.width
    const cy = rect.top + (item.z / length) * rect.height

    rotateStartRef.current = {
      pointerAngle:
        Math.atan2(event.clientY - cy, event.clientX - cx) *
        180 / Math.PI,
      rotation: item.rotation || 0,
    }
  }

  const updateDoor = (id, key, value) => {
    setDoors(current =>
      current.map(item =>
        item.id === id ? { ...item, [key]: value } : item
      )
    )
  }

  const updateWindow = (id, key, value) => {
    setWindows(current =>
      current.map(item =>
        item.id === id ? { ...item, [key]: value } : item
      )
    )
  }

  const setWallStyle = (side, key, value) => {
    setWallStyles(current => ({
      ...current,
      [side]: {
        ...current[side],
        [key]: value,
      },
    }))
  }

  const renderFurnitureLibrary = () => (
    <section className="designer-panel designer-library-panel">
      <div className="designer-panel-title">
        <Sofa size={19} />
        <h3>Furniture Library</h3>
      </div>
      <p className="designer-library-help">
        Choose a furniture item and click its preview to add it to the 2D plan. The same item is available in the 3D view.
      </p>
      <div className="designer-catalog-grid">
        {furnitureOptions.map(option => {
          const catalogItem = {
            catalogId: `furniture-${option.type}`,
            facility: activeFacility || '',
            name: option.label,
            modelType: option.type,
            type: option.type,
            color: furnitureColors[option.type] || '#C6A15B',
            itemWidth: ['table', 'counter', 'sofa', 'reception', 'booth'].includes(option.type) ? 1.5 : 0.9,
            itemDepth: ['table', 'counter', 'sofa', 'reception', 'booth'].includes(option.type) ? 0.9 : 0.8,
            itemHeight: ['shelf'].includes(option.type) ? 1.7 : 1,
          }
          return (
            <div key={option.type} className="designer-catalog-card" draggable
              onDragStart={event => handlePaletteDragStart(event, catalogItem)}
              onClick={() => addFurniture(option.type, width / 2, length / 2, catalogItem)}>
              <FurnitureThumbnail item={catalogItem} />
              <span className="designer-catalog-name">{option.label}</span>
              <button type="button" className="designer-quick-add" aria-label={`Add ${option.label}`}
                onClick={event => { event.stopPropagation(); addFurniture(option.type, width / 2, length / 2, catalogItem) }}>
                <Plus size={15} />
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )

  const renderProfileObjectCards = (items, category) => (
    items.length > 0 ? (
      <div className="designer-catalog-grid">
        {items.map((name, index) => {
          const modelType = getCatalogModelType(name)
          const option = {
            catalogId: `${category.toLowerCase()}-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            facility: category === 'Facility' ? name : (activeFacility || ''),
            name,
            modelType,
            type: modelType,
            color: furnitureColors[modelType] || '#C6A15B',
            itemWidth: ['table', 'desk', 'counter', 'sofa', 'rack'].includes(modelType) ? 1.5 : 0.9,
            itemDepth: ['table', 'desk', 'counter', 'sofa', 'rack'].includes(modelType) ? 0.9 : 0.8,
            itemHeight: ['rack', 'screen', 'computer', 'appliance', 'partition'].includes(modelType) ? 1.5 : 1,
          }
          return (
            <div key={option.catalogId} className="designer-catalog-card" role="button" tabIndex={0}
              onClick={() => addFurniture(option.modelType, width / 2, length / 2, option)}
              onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') addFurniture(option.modelType, width / 2, length / 2, option) }}>
              <FurnitureThumbnail item={option} />
              <span className="designer-catalog-name">{name}</span>
              <button type="button" className="designer-quick-add" aria-label={`Add ${name}`}
                onClick={event => { event.stopPropagation(); addFurniture(option.modelType, width / 2, length / 2, option) }}>
                <Plus size={15} />
              </button>
            </div>
          )
        })}
      </div>
    ) : (
      <p className="designer-library-help">No {category.toLowerCase()} selected in Business Profile.</p>
    )
  )


  return (
    <main className="designer-page">
      <div className="designer-header">
        <div>
          <span className="designer-eyebrow">
            PLANORA BUSINESS STUDIO
          </span>

          <h1>Interactive Business Designer</h1>

          <p>
            Design your cafe room, add openings and arrange furniture.
          </p>

          <Link
            to="/dashboard"
            className="designer-back-link"
          >
            <ArrowLeft size={15} />
            Back to Dashboard
          </Link>
        </div>

        <div className="designer-header-actions">
          <button
            type="button"
            className="designer-save-button"
            onClick={handleSaveDesign}
          >
            <Save size={16} />
            {saved ? 'Saved' : 'Save Design'}
          </button>

          <button
            type="button"
            className="designer-reset-button"
            onClick={resetLayout}
          >
            <RotateCcw size={16} />
            Reset Layout
          </button>
        </div>
      </div>

      <div className="designer-workspace">
        <aside className="designer-sidebar">
          <section className="designer-panel">
            <div className="designer-panel-title">
              <Store size={19} />
              <h3>Room Dimensions</h3>
            </div>

            <Field label="Width (meters)">
              <input
                type="number"
                min="5"
                max="20"
                value={width}
                onChange={e =>
                  setWidth(
                    clamp(Number(e.target.value) || 5, 5, 20)
                  )
                }
              />
            </Field>

            <Field label="Length (meters)">
              <input
                type="number"
                min="5"
                max="20"
                value={length}
                onChange={e =>
                  setLength(
                    clamp(Number(e.target.value) || 5, 5, 20)
                  )
                }
              />
            </Field>

            <Field label="Wall Height (meters)">
              <input
                type="number"
                min="2"
                max="6"
                step="0.1"
                value={wallHeight}
                onChange={e =>
                  setWallHeight(
                    clamp(Number(e.target.value) || 3, 2, 6)
                  )
                }
              />
            </Field>

            <div className="designer-room-info">
              <Ruler size={16} />
              {width}m × {length}m = {width * length} m²
            </div>
          </section>

          {selectedFurniture && (
            <section className="designer-panel designer-left-selected">
              <button
                type="button"
                className="designer-left-selected-trigger"
                onClick={() => setActivePanel('furniture')}
              >
                <span>
                  <Pencil size={16} />
                  Selected Furniture
                </span>
                <strong>{selectedFurniture.name}</strong>
                <small>Click to edit settings on the right →</small>
              </button>
            </section>
          )}

          <section className="designer-panel designer-section-nav">
            <div className="designer-panel-title">
              <PanelsTopLeft size={19} />
              <h3>Design Settings</h3>
            </div>

            <p className="designer-library-help">
              Choose a section. Its settings will appear on the right.
            </p>

<details className="designer-how-to-use">
  <summary>
    <span>How to Use</span>
    <span>.</span>
  </summary>

  <div className="designer-how-to-content">
    <div>
      <strong>1. Furniture Library</strong>
      <p>Choose furniture, floor, walls, ceiling, doors and windows for your business layout.</p>
    </div>

    <div>
      <strong>2. Business Requirements</strong>
      <p>Select a requirement from your Business Profile and add its object to your design.</p>
    </div>

    <div>
      <strong>3. Business Facilities</strong>
      <p>Select a facility from your Business Profile and add the required object.</p>
    </div>

    <div>
      <strong>4. Edit Objects</strong>
      <p>Select an added object to change its size, position, colour and rotation.</p>
    </div>

    <div>
      <strong>5. 2D / 3D View</strong>
      <p>Switch between 2D and 3D to preview your business design.</p>
    </div>

    <div>
      <strong>6. Save Design</strong>
      <p>Click Save Design to save your layout.</p>
    </div>
  </div>
</details>


            <div className="designer-library-nav-group">
              <button type="button"
                className={`designer-section-button ${['furnitureLibrary', 'walls', 'floorCeiling', 'doors', 'windows'].includes(activePanel) ? 'active' : ''}`}
                onClick={() => { setIsFurnitureLibraryExpanded(current => !current); setActivePanel('furnitureLibrary') }}
                aria-expanded={isFurnitureLibraryExpanded}>
                <Sofa size={17} />
                <span>Furniture Library</span>
                <span className="designer-section-arrow">{isFurnitureLibraryExpanded ? '⌄' : '›'}</span>
              </button>
              {isFurnitureLibraryExpanded && (
                <div className="designer-library-subnav">
                  {[
                    { id: 'furnitureLibrary', label: 'Furniture', icon: Armchair },
                    { id: 'walls', label: 'Floor & Walls', icon: PanelsTopLeft },
                    { id: 'floorCeiling', label: 'Floor & Ceiling', icon: LayoutGrid },
                    { id: 'doors', label: 'Doors', icon: DoorOpen },
                    { id: 'windows', label: 'Windows', icon: PanelsTopLeft },
                  ].map(item => {
                    const Icon = item.icon
                    return (
                      <button type="button" key={item.id}
                        className={`designer-section-button designer-section-sub-button ${activePanel === item.id ? 'active' : ''}`}
                        style={{ paddingLeft: '34px' }}
                        onClick={() => setActivePanel(item.id)}>
                        <Icon size={16} /><span>{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="designer-library-nav-group">
              <button type="button"
                className={`designer-section-button ${activePanel === 'businessRequirements' || activePanel.startsWith('requirement:') ? 'active' : ''}`}
                onClick={() => { setIsRequirementsExpanded(current => !current); setActivePanel('businessRequirements') }}
                aria-expanded={isRequirementsExpanded}>
                <ClipboardList size={17} /><span>Business Requirements</span>
                <span className="designer-section-arrow">{isRequirementsExpanded ? '⌄' : '›'}</span>
              </button>
              {isRequirementsExpanded && (
                <div className="designer-library-subnav">
                  {businessRequirements.map((item, index) => (
                    <button type="button" key={`${item}-${index}`}
                      className={`designer-section-button designer-section-sub-button ${activePanel === `requirement:${item}` ? 'active' : ''}`}
                      style={{ paddingLeft: '34px' }}
                      onClick={() => setActivePanel(`requirement:${item}`)}>
                      <span>{item}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="designer-library-nav-group">
              <button type="button"
                className={`designer-section-button ${activePanel === 'businessFacilities' || activePanel.startsWith('facility:') ? 'active' : ''}`}
                onClick={() => { setIsFacilitiesExpanded(current => !current); setActivePanel('businessFacilities') }}
                aria-expanded={isFacilitiesExpanded}>
                <Store size={17} /><span>Business Facilities</span>
                <span className="designer-section-arrow">{isFacilitiesExpanded ? '⌄' : '›'}</span>
              </button>
              {isFacilitiesExpanded && (
                <div className="designer-library-subnav">
                  {businessProfileFacilities.map((item, index) => (
                    <button type="button" key={`${item}-${index}`}
                      className={`designer-section-button designer-section-sub-button ${activePanel === `facility:${item}` ? 'active' : ''}`}
                      style={{ paddingLeft: '34px' }}
                      onClick={() => setActivePanel(`facility:${item}`)}>
                      <span>{item}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </aside>

        <section className="designer-main">
          <div className="designer-toolbar">
            <div>
              <h2>{activeFacility || 'Business'} Floor Plan</h2>
              <p>Configure room structure and arrange furniture.</p>
            </div>
          </div>

          {view === '2d' ? (
            <div className="designer-2d-stage">
              <div
                ref={roomRef}
                className="designer-room-2d"
                style={{
                  width: `${width * 52}px`,
                  height: `${length * 52}px`,
                  maxWidth: '100%',
                  backgroundColor: floorStyle.color,
                  backgroundImage: floorStyle.material === 'wood' || floorStyle.material === 'vinyl'
                    ? 'repeating-linear-gradient(90deg, rgba(72,43,80,.10) 0 1px, transparent 1px 52px)'
                    : floorStyle.material === 'granite' || floorStyle.material === 'terrazzo' || floorStyle.material === 'carpet'
                      ? 'radial-gradient(rgba(72,43,80,.18) 1px, transparent 2px)'
                      : 'linear-gradient(rgba(72,43,80,.10) 1px, transparent 1px), linear-gradient(90deg, rgba(72,43,80,.10) 1px, transparent 1px)',
                  backgroundSize: '26px 26px',
                  borderTop: walls.back
                    ? `8px solid ${wallStyles.back.color}`
                    : '2px dashed #99877D',
                  borderBottom: walls.front
                    ? `8px solid ${wallStyles.front.color}`
                    : '2px dashed #99877D',
                  borderLeft: walls.left
                    ? `8px solid ${wallStyles.left.color}`
                    : '2px dashed #99877D',
                  borderRight: walls.right
                    ? `8px solid ${wallStyles.right.color}`
                    : '2px dashed #99877D',
                }}
                onDragOver={e => {
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'copy'
                }}
                onDrop={handleRoomDrop}
                onPointerDown={e => {
                  if (e.target === roomRef.current) {
                    setSelectedId(null)
                    setActivePanel('walls')
                  }
                }}
              >
                {doors.map(door => (
                  <div
                    key={door.id}
                    className={`designer-2d-opening designer-2d-door door-${door.wall}`}
                    style={{
                      '--opening-position': `${door.position * 100}%`,
                      width: `${door.width * 52}px`,
                    }}
                    title={`${door.type} door - ${door.wall} wall`}
                  >
                    <DoorOpen size={17} />
                  </div>
                ))}

                {windows.map(win => (
                  <div
                    key={win.id}
                    className={`designer-2d-opening designer-2d-window window-${win.wall}`}
                    style={{
                      '--opening-position': `${win.position * 100}%`,
                      width: `${win.width * 52}px`,
                    }}
                    title={`${win.type} window - ${win.wall} wall`}
                  >
                    <PanelsTopLeft size={17} />
                  </div>
                ))}

                {visibleFurniture.map(item => (
                  <div
                    key={item.id}
                    className={`designer-furniture-2d ${
                      selectedId === item.id ? 'selected' : ''
                    } ${
                      dragging2DId === item.id ? 'dragging' : ''
                    }`}
                    style={{
                      left: `${item.x / width * 100}%`,
                      top: `${item.z / length * 100}%`,
                      background: item.color || furnitureColors[item.type],
                      width: `${Math.max(42, (item.itemWidth || 1.2) * 42)}px`,
                      height: `${Math.max(38, (item.itemDepth || 0.9) * 42)}px`,
                      transform: `translate(-50%, -50%) rotate(${item.rotation || 0}deg)`,
                    }}
                    onPointerDown={e => {
                      if (e.target.closest('.designer-rotation-handle')) return

                      e.stopPropagation()
                      setSelectedId(item.id)
                      setActivePanel('furniture')
                      setDragging2DId(item.id)
                      setRotating2DId(null)
                      e.currentTarget.setPointerCapture(e.pointerId)
                    }}
                    onPointerMove={e => handle2DMove(e, item.id)}
                    onPointerUp={handle2DUp}
                    onPointerCancel={handle2DUp}
                    title={`${item.name} â€” Drag to move`}
                  >
                    <FurnitureThumbnail item={item} />
                    <span className="designer-2d-object-label">{item.catalogName || item.name}</span>
                    {selectedId === item.id && (
                      <button
                        type="button"
                        className="designer-rotation-handle"
                        title="Drag to rotate"
                        onPointerDown={e => start2DRotation(e, item)}
                        onPointerMove={e => handle2DMove(e, item.id)}
                        onPointerUp={handle2DUp}
                        onPointerCancel={handle2DUp}
                      >
                        <RotateCw size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="designer-hint">
                <MousePointer2 size={16} />
                Drag furniture to move · Drag round handle to rotate · Drop library items here
              </div>
            </div>
          ) : (
            <div className="designer-3d-stage">
              <Canvas shadows camera={{ position: [12, 11, 13], fov: 45 }}>
                <CafeScene
                  furniture={visibleFurniture}
                  selectedId={selectedId}
                  draggingId={draggingId}
                  width={width}
                  length={length}
                  wallHeight={wallHeight}
                  walls={walls}
                  wallStyles={wallStyles}
                  floorStyle={floorStyle}
                  ceilingStyle={ceilingStyle}
                  doors={doors}
                  windows={windows}
                  cameraPreset={cameraPreset}
                  onSelect={id => {
                    setSelectedId(id)
                    if (id) setActivePanel('furniture')
                  }}
                  onDragStart={(id, mode) =>
                    setDraggingId({ id, mode })
                  }
                  onDragMove={(id, x, z) =>
                    updateFurniturePosition(id, x, z)
                  }
                  onDragEnd={() => setDraggingId(null)}
                  onRotate={(id, delta) => {
                    const item = furniture.find(f => f.id === id)
                    if (item) {
                      updateRotation(
                        id,
                        (item.rotation || 0) + delta
                      )
                    }
                  }}
                />
              </Canvas>

              <div className="designer-3d-hint">
                <MousePointer2 size={16} />
                Left-click drag: Move · Right-click drag: Rotate · Empty space: Camera
              </div>
            </div>
          )}

          <div className="designer-bottom-view-area">
            <div className="designer-view-switch">
              <button
                className={view === '2d' ? 'active' : ''}
                onClick={() => setView('2d')}
              >
                <LayoutGrid size={17} />
                2D View
              </button>

              <button
                className={view === '3d' ? 'active' : ''}
                onClick={() => setView('3d')}
              >
                <Box size={17} />
                3D View
              </button>
              {view === '3d' && (
                <div className="designer-camera-controls">
                  {['orbit', 'top', 'front', 'back', 'left', 'right'].map(preset => (
                    <button type="button" key={preset} className={cameraPreset === preset ? 'active' : ''}
                      onClick={() => setCameraPreset(preset)}>{preset === 'orbit' ? '360°' : preset[0].toUpperCase() + preset.slice(1)}</button>
                  ))}
                </div>
              )}
            </div>

            <p>
              <strong>How to use:</strong> 2D View is for precise floor-plan
              placement. Drag furniture to move it and use the round handle
              to rotate. 3D View lets you inspect the room from different
              angles; left-drag an item to move and right-drag to rotate.
              Use Design Settings to customize walls, floor, ceiling, doors,
              windows and furniture.
            </p>
          </div>

          <div className="designer-status-bar">
            <div>
              <CheckCircle2 size={17} />
              <span>Design workspace ready</span>
            </div>

            <span>
              {furniture.length} objects · {doors.length} doors · {windows.length} windows · 30 facilities / 600 catalog objects
            </span>
          </div>

          <div className="designer-note">
            <strong>Note:</strong>{' '}
            {saved
              ? savedMessage
              : 'Your design changes are not saved yet. Click Save Design to store room styles, facility objects, dimensions and positions in this browser.'}
          </div>

          <div className="designer-footer-actions">
            <Link to="/dashboard" className="designer-footer-back">
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <Link to="/reports" className="designer-continue-button">
              Continue to Reports
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        <aside className="designer-details-sidebar">
          {activePanel === 'walls' && (
            <section className="designer-panel">
              <div className="designer-panel-title">
                <PanelsTopLeft size={19} />
                <h3>Floor & Walls</h3>
              </div>

              {wallNames.map(side => (
                <label className="designer-wall-toggle" key={side}>
                  <span>
                    {side[0].toUpperCase() + side.slice(1)} Wall
                  </span>
                  <input
                    type="checkbox"
                    checked={walls[side]}
                    onChange={e =>
                      setWalls(current => ({
                        ...current,
                        [side]: e.target.checked,
                      }))
                    }
                  />
                </label>
              ))}

              <div className="designer-subsection-title">
                Wall appearance
              </div>

              {wallNames.map(side => (
                <div className="designer-style-card" key={side}>
                  <strong>{side} wall</strong>

                  <div className="designer-subsection-title">10 wall varieties</div>
                  <RoomVariantPicker title="Wall" options={ROOM_VARIANTS.wall} selected={wallStyles[side].variant || wallStyles[side].design}
                    onSelect={(variant, color) => { setWallStyle(side, 'variant', variant); setWallStyle(side, 'design', variant); setWallStyle(side, 'color', color) }} />

                  <Field label="Wall colour">
                    <input
                      type="color"
                      value={wallStyles[side].color}
                      onChange={e =>
                        setWallStyle(side, 'color', e.target.value)
                      }
                    />
                  </Field>

                  <Field label="Finish">
                    <select
                      value={wallStyles[side].design}
                      onChange={e =>
                        setWallStyle(side, 'design', e.target.value)
                      }
                    >
                      {ROOM_VARIANTS.wall.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </Field>
                </div>
              ))}
            </section>
          )}

          {activePanel === 'floorCeiling' && (
            <section className="designer-panel">
              <div className="designer-panel-title">
                <LayoutGrid size={19} />
                <h3>Floor & Ceiling</h3>
              </div>

              <div className="designer-subsection-title">10 Floor varieties</div>
              <RoomVariantPicker title="Floor" options={ROOM_VARIANTS.floor} selected={floorStyle.variant || floorStyle.material}
                onSelect={(variant, color) => setFloorStyle(current => ({ ...current, variant, material: variant, color }))} />

              <Field label="Floor material">
                <select
                  value={floorStyle.material}
                  onChange={e =>
                    setFloorStyle({
                      material: e.target.value,
                      color: floorPresets[e.target.value],
                    })
                  }
                >
                  {Object.keys(floorPresets).map(k => (
                    <option key={k} value={k}>
                      {k[0].toUpperCase() + k.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Floor colour">
                <input
                  type="color"
                  value={floorStyle.color}
                  onChange={e =>
                    setFloorStyle(current => ({
                      ...current,
                      color: e.target.value,
                    }))
                  }
                />
              </Field>

              <div className="designer-subsection-title">10 Ceiling varieties</div>
              <RoomVariantPicker title="Ceiling" options={ROOM_VARIANTS.ceiling} selected={ceilingStyle.variant || ceilingStyle.material}
                onSelect={(variant, color) => setCeilingStyle(current => ({ ...current, variant, material: variant, color }))} />

              <Field label="Ceiling design">
                <select
                  value={ceilingStyle.material}
                  onChange={e =>
                    setCeilingStyle({
                      material: e.target.value,
                      color: ceilingPresets[e.target.value],
                    })
                  }
                >
                  {Object.keys(ceilingPresets).map(key => (
                    <option key={key} value={key}>
                      {key.replace(/-/g, ' ').replace(/^./, letter => letter.toUpperCase())}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Ceiling colour">
                <input
                  type="color"
                  value={ceilingStyle.color}
                  onChange={e =>
                    setCeilingStyle(current => ({
                      ...current,
                      color: e.target.value,
                    }))
                  }
                />
              </Field>
            </section>
          )}

          {activePanel === 'doors' && (
            <section className="designer-panel">
              <div className="designer-panel-title">
                <DoorOpen size={19} />
                <h3>Doors</h3>
              </div>

              {doors.map((door, index) => (
                <div className="designer-opening-card" key={door.id}>
                  <strong>Door {index + 1}</strong>

                  <Field label="Wall">
                    <select
                      value={door.wall}
                      onChange={e =>
                        updateDoor(door.id, 'wall', e.target.value)
                      }
                    >
                      {wallNames.map(s => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </Field>

                  <div className="designer-subsection-title">10 door varieties</div>
                  <RoomVariantPicker title="Door" options={ROOM_VARIANTS.door} selected={door.variant || door.type}
                    onSelect={(variant, color) => { updateDoor(door.id, 'variant', variant); updateDoor(door.id, 'type', variant); updateDoor(door.id, 'color', color); updateDoor(door.id, 'material', ['wood','metal','fire'].includes(variant) ? variant : 'glass') }} />
                  <Field label="Style">
                    <select
                      value={door.type}
                      onChange={e =>
                        updateDoor(door.id, 'type', e.target.value)
                      }
                    >
                      {ROOM_VARIANTS.door.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </Field>

                  <Field label="Door material">
                    <select
                      value={door.material}
                      onChange={e =>
                        updateDoor(door.id, 'material', e.target.value)
                      }
                    >
                      <option value="wood">Wood</option>
                      <option value="glass">Glass</option>
                      <option value="metal">Metal</option>
                      <option value="fire">Fire-rated finish</option>
                    </select>
                  </Field>

                  <Field label="Door colour">
                    <input
                      type="color"
                      value={door.color}
                      onChange={e =>
                        updateDoor(door.id, 'color', e.target.value)
                      }
                    />
                  </Field>

                  <Field label="Handle finish">
                    <select
                      value={door.handle}
                      onChange={e =>
                        updateDoor(door.id, 'handle', e.target.value)
                      }
                    >
                      <option value="gold">Antique Gold</option>
                      <option value="black">Black</option>
                      <option value="silver">Silver</option>
                    </select>
                  </Field>

                  <Field label="Height (m)">
                    <input
                      type="number"
                      min="1.8"
                      max="2.8"
                      step="0.1"
                      value={door.height}
                      onChange={e =>
                        updateDoor(
                          door.id,
                          'height',
                          clamp(Number(e.target.value) || 1.8, 1.8, 2.8)
                        )
                      }
                    />
                  </Field>

                  <Field label="Position along wall (0â€“1)">
                    <input
                      type="number"
                      min="0.1"
                      max="0.9"
                      step="0.05"
                      value={door.position}
                      onChange={e =>
                        updateDoor(
                          door.id,
                          'position',
                          clamp(Number(e.target.value) || 0.5, 0.1, 0.9)
                        )
                      }
                    />
                  </Field>

                  <Field label="Width (m)">
                    <input
                      type="number"
                      min="0.7"
                      max="2.5"
                      step="0.1"
                      value={door.width}
                      onChange={e =>
                        updateDoor(
                          door.id,
                          'width',
                          clamp(Number(e.target.value) || 0.7, 0.7, 2.5)
                        )
                      }
                    />
                  </Field>

                  <button
                    className="designer-structure-remove"
                    onClick={() =>
                      setDoors(current =>
                        current.filter(x => x.id !== door.id)
                      )
                    }
                  >
                    <Trash2 size={14} />
                    Remove Door
                  </button>
                </div>
              ))}

              <button
                className="designer-structure-button"
                onClick={() =>
                  setDoors(current => [...current, createDoor()])
                }
              >
                <Plus size={15} />
                Add Door
              </button>
            </section>
          )}

          {activePanel === 'windows' && (
            <section className="designer-panel">
              <div className="designer-panel-title">
                <PanelsTopLeft size={19} />
                <h3>Windows</h3>
              </div>

              {windows.map((win, index) => (
                <div className="designer-opening-card" key={win.id}>
                  <strong>Window {index + 1}</strong>

                  <Field label="Wall">
                    <select
                      value={win.wall}
                      onChange={e =>
                        updateWindow(win.id, 'wall', e.target.value)
                      }
                    >
                      {wallNames.map(s => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </Field>

                  <div className="designer-subsection-title">10 window varieties</div>
                  <RoomVariantPicker title="Window" options={ROOM_VARIANTS.window} selected={win.variant || win.type}
                    onSelect={(variant, color) => { updateWindow(win.id, 'variant', variant); updateWindow(win.id, 'type', variant); updateWindow(win.id, 'frameColor', color); updateWindow(win.id, 'glassStyle', ['frosted','tinted'].includes(variant) ? variant : 'clear') }} />
                  <Field label="Style">
                    <select
                      value={win.type}
                      onChange={e =>
                        updateWindow(win.id, 'type', e.target.value)
                      }
                    >
                      {ROOM_VARIANTS.window.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </Field>

                  <Field label="Glass style">
                    <select
                      value={win.glassStyle}
                      onChange={e =>
                        updateWindow(win.id, 'glassStyle', e.target.value)
                      }
                    >
                      <option value="clear">Clear glass</option>
                      <option value="frosted">Frosted glass</option>
                      <option value="tinted">Tinted glass</option>
                    </select>
                  </Field>

                  <Field label="Frame colour">
                    <input
                      type="color"
                      value={win.frameColor}
                      onChange={e =>
                        updateWindow(win.id, 'frameColor', e.target.value)
                      }
                    />
                  </Field>

                  <Field label="Frame material">
                    <select
                      value={win.frameMaterial}
                      onChange={e =>
                        updateWindow(win.id, 'frameMaterial', e.target.value)
                      }
                    >
                      <option value="aluminium">Aluminium</option>
                      <option value="wood">Wood</option>
                      <option value="uPVC">uPVC</option>
                    </select>
                  </Field>

                  <Field label="Position along wall (0â€“1)">
                    <input
                      type="number"
                      min="0.1"
                      max="0.9"
                      step="0.05"
                      value={win.position}
                      onChange={e =>
                        updateWindow(
                          win.id,
                          'position',
                          clamp(Number(e.target.value) || 0.5, 0.1, 0.9)
                        )
                      }
                    />
                  </Field>

                  <Field label="Width (m)">
                    <input
                      type="number"
                      min="0.6"
                      max="4"
                      step="0.1"
                      value={win.width}
                      onChange={e =>
                        updateWindow(
                          win.id,
                          'width',
                          clamp(Number(e.target.value) || 0.6, 0.6, 4)
                        )
                      }
                    />
                  </Field>

                  <button
                    className="designer-structure-remove"
                    onClick={() =>
                      setWindows(current =>
                        current.filter(x => x.id !== win.id)
                      )
                    }
                  >
                    <Trash2 size={14} />
                    Remove Window
                  </button>
                </div>
              ))}

              <button
                className="designer-structure-button"
                onClick={() =>
                  setWindows(current => [...current, createWindow()])
                }
              >
                <Plus size={15} />
                Add Window
              </button>
            </section>
          )}

          {activePanel === 'furnitureLibrary' && renderFurnitureLibrary()}
          {activePanel === 'businessRequirements' && (
            <section className="designer-panel designer-library-panel">
              <div className="designer-panel-title"><ClipboardList size={19} /><h3>Business Requirements</h3></div>
              {businessRequirements.length > 0 ? renderProfileObjectCards(businessRequirements, 'Requirement') : null}
            </section>
          )}

          {activePanel === 'businessFacilities' && (
            <section className="designer-panel designer-library-panel">
              <div className="designer-panel-title"><Store size={19} /><h3>Business Facilities</h3></div>
              {businessProfileFacilities.length > 0 ? renderProfileObjectCards(businessProfileFacilities, 'Facility') : null}
            </section>
          )}

          {activePanel.startsWith('requirement:') && (
            <section className="designer-panel designer-library-panel">
              {renderProfileObjectCards([activePanel.slice('requirement:'.length)], 'Requirement')}
            </section>
          )}

          {activePanel.startsWith('facility:') && (
            <section className="designer-panel designer-library-panel">
              {renderProfileObjectCards([activePanel.slice('facility:'.length)], 'Facility')}
            </section>
          )}

          {activePanel === 'furniture' && selectedFurniture && (
            <section className="designer-panel designer-selected-panel">
              <div className="designer-panel-title">
                <Pencil size={18} />
                <h3>Selected Furniture</h3>
              </div>

              <div className="designer-selected-name">
                <span
                  className="designer-color-dot"
                  style={{
                    background:
                      selectedFurniture.color ||
                      furnitureColors[selectedFurniture.type],
                  }}
                />
                {selectedFurniture.type}
              </div>

              <Field label="Furniture name / label">
                <input
                  type="text"
                  maxLength="30"
                  value={selectedFurniture.name}
                  onChange={e =>
                    updateSelectedItem('name', e.target.value)
                  }
                />
              </Field>

              <div className="designer-subsection-title">
                Item customization
              </div>

              <Field label="Item colour">
                <input
                  type="color"
                  value={
                    selectedFurniture.color ||
                    furnitureColors[selectedFurniture.type] ||
                    '#C6A15B'
                  }
                  onChange={e =>
                    updateSelectedItem('color', e.target.value)
                  }
                />
              </Field>

              <Field label="Material">
                <select
                  value={selectedFurniture.material || 'wood'}
                  onChange={e =>
                    updateSelectedItem('material', e.target.value)
                  }
                >
                  <option value="wood">Wood</option>
                  <option value="metal">Metal</option>
                  <option value="fabric">Fabric</option>
                  <option value="glass">Glass</option>
                  <option value="plastic">Plastic</option>
                </select>
              </Field>

              <Field label="Size">
                <input
                  type="range"
                  min="0.6"
                  max="1.8"
                  step="0.1"
                  value={selectedFurniture.size || 1}
                  onChange={e =>
                    updateSelectedItem('size', Number(e.target.value))
                  }
                />
              </Field>

              <div className="designer-subsection-title">Dimensions (meters)</div>
              <div className="designer-position-grid">
                <Field label="Width"><input type="number" min="0.2" max="5" step="0.1" value={selectedFurniture.itemWidth || 1.2} onChange={e => updateSelectedItem('itemWidth', clamp(Number(e.target.value) || 0.2, 0.2, 5))} /></Field>
                <Field label="Depth"><input type="number" min="0.2" max="5" step="0.1" value={selectedFurniture.itemDepth || 0.9} onChange={e => updateSelectedItem('itemDepth', clamp(Number(e.target.value) || 0.2, 0.2, 5))} /></Field>
              </div>
              <Field label="Height"><input type="number" min="0.2" max="5" step="0.1" value={selectedFurniture.itemHeight || 1} onChange={e => updateSelectedItem('itemHeight', clamp(Number(e.target.value) || 0.2, 0.2, 5))} /></Field>

              <div className="designer-position-heading">
                <Move3D size={16} />
                Position
              </div>

              <div className="designer-position-grid">
                <Field label="X Position">
                  <input
                    type="number"
                    step="0.1"
                    value={selectedFurniture.x}
                    onChange={e =>
                      updateFurniturePosition(
                        selectedId,
                        Number(e.target.value),
                        selectedFurniture.z
                      )
                    }
                  />
                </Field>

                <Field label="Z Position">
                  <input
                    type="number"
                    step="0.1"
                    value={selectedFurniture.z}
                    onChange={e =>
                      updateFurniturePosition(
                        selectedId,
                        selectedFurniture.x,
                        Number(e.target.value)
                      )
                    }
                  />
                </Field>
              </div>

              <div className="designer-position-heading">
                <RotateCw size={16} />
                Rotation
              </div>

              <div className="designer-rotation-display">
                <span>Current angle</span>
                <strong>{Math.round(selectedFurniture.rotation || 0)}Â°</strong>
              </div>

              <p className="designer-rotation-help">
                2D: drag the round handle. 3D: right-click and drag the furniture.
              </p>

              <button
                className="designer-duplicate-button"
                onClick={duplicateSelected}
              >
                <Copy size={16} />
                Duplicate Furniture
              </button>

              <button
                className="designer-delete-button"
                onClick={removeSelected}
              >
                <Trash2 size={16} />
                Remove Furniture
              </button>
            </section>
          )}

          {activePanel === 'furniture' && !selectedFurniture && (
            <section className="designer-panel">
              <p>
                Select a furniture item in the room or add one from Furniture Library.
              </p>
            </section>
          )}


        </aside>
        
      </div>
    </main>
  )
}

export function BusinessDesignerScene({ design }) {
  if (!design) return null;

  const {
    width = 8,
    length = 6,
    wallHeight = 3,
    walls = {},
    wallStyles = {},
    floorStyle = { color: '#E9DDCA', material: 'tile' },
    ceilingStyle = {},
    doors = [],
    windows = [],
    furniture = [],
  } = design;

  return (
    <Canvas
      shadows
      camera={{ position: [0, 18, 0.01], fov: 45 }}
    >
      <CafeScene
        furniture={furniture}
        selectedId={null}
        draggingId={null}
        width={width}
        length={length}
        wallHeight={wallHeight}
        walls={walls}
        wallStyles={wallStyles}
        floorStyle={floorStyle}
        ceilingStyle={ceilingStyle}
        doors={doors}
        windows={windows}
        cameraPreset="top"
        onSelect={() => {}}
        onDragStart={() => {}}
        onDragMove={() => {}}
        onDragEnd={() => {}}
        onRotate={() => {}}
      />
    </Canvas>
  );
}


export default BusinessDesigner