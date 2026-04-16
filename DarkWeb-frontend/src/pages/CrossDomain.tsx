import { useEffect, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { API_BASE_URL } from "../config";

export default function CrossDomain() {
  const [graphData, setGraphData] = useState<any>({ nodes: [], links: [] });
  const [actors, setActors] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const res = await fetch(`${API_BASE_URL}dashboard/actor-network/global`);
    const data = await res.json();

    const nodeMap = new Map();
    const links: any[] = [];

    data.actors.forEach((actor: any) => {
      const emailId = `email:${actor.email}`;

      // EMAIL NODE
      if (!nodeMap.has(emailId)) {
        nodeMap.set(emailId, {
          id: emailId,
          label: actor.email,
          type: "email",
          group: actor.cross_topic_count,
          val: Math.max(actor.total_occurrences, 2),
          risk: actor.risk_score,
        });
      }

      // WALLET NODES
      actor.btc_wallets.forEach((wallet: string) => {
        const walletId = `btc:${wallet}`;

        if (!nodeMap.has(walletId)) {
          nodeMap.set(walletId, {
            id: walletId,
            label: wallet,
            type: "btc",
            group: 2,
            val: 2,
          });
        }

        links.push({ source: emailId, target: walletId });
      });

      // PGP NODES
      actor.pgp_keys.forEach((pgp: string) => {
        const pgpId = `pgp:${pgp}`;

        if (!nodeMap.has(pgpId)) {
          nodeMap.set(pgpId, {
            id: pgpId,
            label: pgp,
            type: "pgp",
            group: 3,
            val: 2,
          });
        }

        links.push({ source: emailId, target: pgpId });
      });
    });

    setGraphData({
      nodes: Array.from(nodeMap.values()),
      links,
    });

    setActors(data.actors.slice(0, 10));
  };

  // 🎨 NODE COLORS
  const getNodeColor = (node: any) => {
    if (node.type === "email") return "#60A5FA"; // blue
    if (node.type === "btc") return "#F59E0B"; // orange
    if (node.type === "pgp") return "#34D399"; // green
    return "#999";
  };

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl font-bold mb-6">
        Cross Domain Actor Intelligence
      </h1>

      {/* GRAPH */}
      <div className="h-[550px] bg-black rounded-xl mb-8 border border-gray-800">
        <ForceGraph2D
          graphData={graphData}
          nodeLabel={(node: any) =>
            `${node.label}\nType: ${node.type}\nRisk: ${node.risk || 0}`
          }
          nodeAutoColorBy="group"
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            const label = node.label;
            const fontSize = 12 / globalScale;

            ctx.beginPath();
            ctx.arc(node.x, node.y, node.val || 4, 0, 2 * Math.PI);
            ctx.fillStyle = getNodeColor(node);
            ctx.fill();

            // glow effect
            ctx.shadowColor = getNodeColor(node);
            ctx.shadowBlur = 15;

            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.fillStyle = "white";
            ctx.fillText(label.slice(0, 20), node.x + 6, node.y + 6);
          }}
          linkDirectionalParticles={2}
          linkDirectionalParticleSpeed={0.005}
          linkColor={() => "#888"}
        />
      </div>

      {/* TOP ACTORS */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Top Risky Actors</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actors.map((a: any, i: number) => (
            <div
              key={i}
              className="p-4 bg-gray-900 rounded-lg border border-gray-800"
            >
              <p className="text-sm text-gray-400">Email</p>
              <p className="text-white font-semibold break-all">{a.email}</p>

              <p className="text-sm mt-2">
                Topics:{" "}
                <span className="text-blue-400">{a.topics.join(", ")}</span>
              </p>

              <p className="text-sm mt-1">
                Risk Score:{" "}
                <span className="text-red-400 font-semibold">
                  {a.risk_score}
                </span>
              </p>

              <p className="text-xs text-gray-500 mt-2">
                Wallets: {a.btc_wallets.length} | PGP: {a.pgp_keys.length}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
