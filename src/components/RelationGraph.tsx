import { useEffect, useMemo, useRef, useState } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { useNavigate } from 'react-router-dom'
import { atlas } from '../lib/data'
import { relationVisual } from '../lib/relationStyles'
import type { Paper, Relation } from '../types'

interface GraphNode {
  id: string
  shortTitle: string
  title: string
  x?: number
  y?: number
  degree: number
}

interface GraphLink {
  source: string | GraphNode
  target: string | GraphNode
  type: string
  dimension: string
  description: string
  curvature: number
}

interface ForceGraphHandle {
  graph2ScreenCoords: (x: number, y: number) => { x: number, y: number }
  zoom: () => number
  zoomToFit: (duration?: number, padding?: number) => void
  d3Force: (name: string) => { strength?: (value: number) => void; distance?: (value: number) => void } | undefined
}

interface RelationGraphProps {
  papers: Paper[]
  relations: Relation[]
  selectedPaperId: string
}

export function RelationGraph({ papers, relations, selectedPaperId }: RelationGraphProps) {
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<ForceGraphHandle>(null)
  const [size, setSize] = useState({ width: 960, height: 760 })

  useEffect(() => {
    if (!containerRef.current) return
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: Math.max(430, Math.min(650, window.innerHeight * 0.62)) })
    })
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  const portrait = size.width < size.height
  const graphData = useMemo(() => {
    const degree = new Map(papers.map((paper) => [paper.id, 0]))
    relations.forEach((relation) => {
      degree.set(relation.from, (degree.get(relation.from) ?? 0) + 1)
      degree.set(relation.to, (degree.get(relation.to) ?? 0) + 1)
    })
    const nodes: GraphNode[] = papers.map((paper, index) => {
      const angle = (index / Math.max(papers.length, 1)) * Math.PI * 2 - (portrait ? 0 : Math.PI / 2)
      const radius = 140 + (index % 3) * 34
      return {
        id: paper.id,
        shortTitle: paper.short_title,
        title: paper.title,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        degree: degree.get(paper.id) ?? 0,
      }
    })
    const links: GraphLink[] = relations.map((relation) => ({
      ...relation,
      source: relation.from,
      target: relation.to,
      curvature: relationVisual(relation.type).curvature,
    }))
    return { nodes, links }
  }, [papers, relations, portrait])

  useEffect(() => {
    const charge = graphRef.current?.d3Force('charge')
    charge?.strength?.(-420)
    const link = graphRef.current?.d3Force('link')
    link?.distance?.(126)
  }, [graphData])

  const boxes: { x: number, y: number, w: number, h: number }[] = []
  function fit() {
    if (papers.length > 30 && size.width > 100) {
      // Use spare space on the long axis before choosing which labels will fit.
      const points = graphData.nodes
      const xs = points.map(p => p.x ?? 0)
      const ys = points.map(p => p.y ?? 0)
      const spanX = Math.max(...xs) - Math.min(...xs)
      const spanY = Math.max(...ys) - Math.min(...ys)
      if (spanX && spanY) {
        const stretch = Math.sqrt(((size.width - 100) / (size.height - 100)) / (spanX / spanY))
        for (const node of points) {
          node.x = (node.x ?? 0) * stretch
          node.y = (node.y ?? 0) / stretch
        }
      }
    }
    graphRef.current?.zoomToFit(0, papers.length > 30 ? Math.min(56, size.width / 9) : Math.min(80, size.width / 7))
  }
  useEffect(() => {
    const frame = requestAnimationFrame(fit)
    return () => cancelAnimationFrame(frame)
  }, [size.width, size.height])

  return (
    <div className="relation-graph" ref={containerRef} aria-label="Interactive paper relation graph">
      <button type="button" className="fit-graph" onClick={fit}>Fit graph</button>
      <ForceGraph2D
        ref={graphRef}
        width={size.width}
        height={size.height}
        graphData={graphData}
        backgroundColor="#f1f6ff"
        nodeLabel={(node: unknown) => {
          const graphNode = node as GraphNode
          return graphNode.title.replace(/&/g, '&amp;').replace(/</g, '&lt;')
        }}
        onRenderFramePre={() => {
          boxes.length = 0
          boxes.push({ x: size.width - 58, y: 32, w: 55, h: 28 })
          for (const n of graphData.nodes) {
            const point = graphRef.current?.graph2ScreenCoords(n.x ?? 0, n.y ?? 0)
            if (point) boxes.push({ ...point, w: 8, h: 8 })
          }
        }}
        nodeCanvasObject={(node: unknown, context: CanvasRenderingContext2D, globalScale: number) => {
          const graphNode = node as GraphNode
          const selected = graphNode.id === selectedPaperId
          const compact = papers.length > 30 && globalScale < 0.75
          const radius = (selected ? 8 : compact ? Math.min(6, 3.6 + graphNode.degree / 2) : 6) / globalScale
          context.beginPath()
          context.arc(graphNode.x ?? 0, graphNode.y ?? 0, radius, 0, Math.PI * 2)
          context.fillStyle = selected ? '#b34d38' : '#255cc3'
          context.fill()
          context.lineWidth = (selected ? 2.5 : 1.5) / globalScale
          context.strokeStyle = selected ? '#111814' : '#f1f6ff'
          context.stroke()

          if (!selected && compact && graphNode.degree < 2) return
          const x = graphNode.x ?? 0
          const y = graphNode.y ?? 0
          const center = graphRef.current?.graph2ScreenCoords(x, y)
          if (!center) return
          context.save()
          context.translate(x, y)
          context.scale(1 / globalScale, 1 / globalScale)
          context.font = '600 16px "IBM Plex Sans", sans-serif'
          context.textAlign = 'center'
          context.textBaseline = 'middle'
          const w = context.measureText(graphNode.shortTitle).width / 2 + 3
          const h = 11
          // Reserve each visible label in screen space. Try both sides before stacking.
          const side = center.x < size.width / 2 ? -1 : 1
          const below = center.y > size.height / 2 ? 1 : -1
          const offsets = [[side * (w + 11), 0], [0, below * 22], [-side * (w + 11), 0],
            [0, -below * 22], [w, 22], [-w, 22], [w, -22], [-w, -22]]
          for (const [dx, dy] of offsets) {
            const cx = center.x + dx
            const cy = center.y + dy
            if (cx < w || cx + w > size.width || cy < h || cy + h > size.height) continue
            if (boxes.some(b => Math.abs(b.x - cx) < b.w + w && Math.abs(b.y - cy) < b.h + h)) continue
            boxes.push({ x: cx, y: cy, w, h })
            context.fillStyle = 'rgba(241,246,255,0.96)'
            context.fillRect(dx - w, dy - h, w * 2, h * 2)
            context.fillStyle = selected ? '#943219' : '#182d52'
            context.fillText(graphNode.shortTitle, dx, dy)
            break
          }
          context.restore()
        }}
        nodePointerAreaPaint={(node: unknown, color: string, context: CanvasRenderingContext2D) => {
          const graphNode = node as GraphNode
          context.beginPath()
          context.arc(graphNode.x ?? 0, graphNode.y ?? 0, 12 / (graphRef.current?.zoom() ?? 1), 0, Math.PI * 2)
          context.fillStyle = color
          context.fill()
        }}
        linkColor={(link: unknown) => relationVisual((link as GraphLink).type).color}
        linkWidth={(link: unknown) => relationVisual((link as GraphLink).type).width}
        linkCurvature={(link: unknown) => (link as GraphLink).curvature}
        linkDirectionalArrowLength={0}
        linkLineDash={(link: unknown) => relationVisual((link as GraphLink).type).dash}
        linkLabel={(link: unknown) => {
          const graphLink = link as GraphLink
          return [atlas.taxonomy.relation_types[graphLink.type]?.label, graphLink.description].join(' · ').replace(/&/g, '&amp;').replace(/</g, '&lt;')
        }}
        warmupTicks={100}
        cooldownTicks={0}
        d3AlphaDecay={0.06}
        d3VelocityDecay={0.4}
        onEngineStop={fit}
        onNodeClick={(node: unknown) => navigate(`/papers/${(node as GraphNode).id}`)}
      />
    </div>
  )
}
