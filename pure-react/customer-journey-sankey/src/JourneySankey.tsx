import {
  Sankey,
  SankeyLegend,
  SankeySeries,
  SankeySubtitle,
  SankeyTitle,
  SankeyTooltip,
  type SankeyLinkColorType,
  type SankeyNodeClickEvent,
  type SankeyNodeRenderEvent,
} from '@syncfusion/react-sankey/src';
import type { Journey } from './data/buildJourney';

interface JourneySankeyProps {
  journey: Journey;
  colorType: SankeyLinkColorType;
  subtitle: string;
  onNodeSelect: (nodeLabel: string) => void;
}

export function JourneySankey({ journey, colorType, subtitle, onNodeSelect }: JourneySankeyProps) {
  // Node fill by name, taken from the node list built in buildJourney.
  const nodeColors: Record<string, string> = Object.fromEntries(journey.nodes.map(n => [n.text, n.color]));

  // Runs per node during layout. Mutate args only; no React state here.
  const colorNodes = (args: SankeyNodeRenderEvent) => {
    const fill = nodeColors[args.node.label];
    if (fill) args.fill = fill;
  };

  return (
    <Sankey
      id="customer-journey"
      width="100%"
      height="460px"
      nodeRender={colorNodes}
      onNodeClick={(args: SankeyNodeClickEvent) => onNodeSelect(args.node.label)}
    >
      <SankeyTitle text="Customer journey: signup to purchase" />
      <SankeySubtitle text={subtitle} />
      <SankeySeries
        dataSource={journey.flows}
        sourceField="from"
        targetField="to"
        valueField="value"
        nodeSettings={{ width: 18, padding: 16, sort: 'Data' }}
        linkSettings={{ colorType, opacity: 0.45, highlightOpacity: 0.9, inactiveOpacity: 0.08, curvature: 0.5 }}
        labelSettings={{ visible: true, edgePlacement: 'Inside' }}
      />
      <SankeyLegend visible={false} />
      <SankeyTooltip
        enable
        valueFormat="n0"
        nodeFormat="${node.label}: ${node.value} users"
        linkFormat="${link.source.label} → ${link.target.label}: ${link.value} users"
      />
    </Sankey>
  );
}
