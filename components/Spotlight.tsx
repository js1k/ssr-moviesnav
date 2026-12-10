"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icon";
import { sites } from "@/lib/catalog";

const frames = [
  { id: "blender", img: "/images/charge.webp", caption: "CHARGE", year: "2022", alt: "《Charge》剧照，人物站在薄雾笼罩的巨型工业设施前", description: "从《Charge》到《Sintel》，观看开放电影，走进每一帧动画背后的创作现场。" },
  { id: "redbull", img: "/images/padel.webp", caption: "PREMIER PADEL", year: "Red Bull TV", alt: "Premier Padel 板式网球巡回赛宣传照", description: "从山地赛道到板式网球场，跟着运动员的视角，发现赛事直播与运动纪录片。" },
  { id: "nasa", img: "/images/orbit.webp", caption: "EARTH FROM ORBIT", year: "NASA", alt: "从地球轨道俯瞰蓝色地球与空间站结构", description: "透过航天任务的镜头，从近地轨道望向深空，探索美国国家航空航天局的影像档案。" },
];
export function Spotlight() {
  const [index, setIndex] = useState(0);
  const frame = frames[index];
  const site = sites.find((s) => s.slug === frame.id)!;
  const go = (delta: number) => setIndex((i) => (i + delta + frames.length) % frames.length);
  return <section className={"spotlight slide-" + frame.id} aria-label="编辑精选站点" aria-roledescription="轮播">
    <Image key={frame.id} src={frame.img} className="spot-image" alt={frame.alt} fill sizes="(max-width: 680px) 100vw, (max-width: 1360px) 94vw, 1280px" preload={index === 0} unoptimized/>
    <div className="spot-shade"/>
    <div className="spot-content" aria-live="polite">
      <div className="spot-kicker"><Icon name="star" size={14}/><span>编辑精选</span><i/>SPOTLIGHT</div>
      <h2>{site.name}</h2>
      <p>{frame.description}</p>
      <div className="spot-actions"><a className="primary" href={site.url} target="_blank" rel="noopener noreferrer">访问站点<Icon name="external" size={16}/></a><Link className="more" href={"/site/" + site.slug}>站点详情<Icon name="right" size={13}/></Link></div>
    </div>
    <div className="spot-controls">
      <div className="progress" aria-label="选择精选站点">{frames.map((f, i) => <button key={f.id} onClick={() => setIndex(i)} aria-label={"展示 " + sites.find((s) => s.slug === f.id)!.name} aria-pressed={i === index}><span/></button>)}</div>
      <div className="frame-info"><Icon name="frame" size={15}/><span>{frame.caption}</span><b/> {frame.year}</div>
      <div className="slide-nav"><button onClick={() => go(-1)} aria-label="上一张精选"><Icon name="left" size={15}/></button><button onClick={() => go(1)} aria-label="下一张精选"><Icon name="right" size={15}/></button></div>
    </div>
  </section>;
}
