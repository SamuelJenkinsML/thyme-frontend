import defaultMdxComponents from "fumadocs-ui/mdx";
import { Callout } from "fumadocs-ui/components/callout";
import { Card, Cards } from "fumadocs-ui/components/card";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import {
  DecisionMemoryLoopExplainer,
  KnowledgeTimeExplainer,
  StateVsStatelessExplainer,
} from "@/components/explainers";
import {
  SparkovBenchmarkChart,
  SparkovStateExplainer,
} from "@/components/explainers/sparkov-explainers";

export const blogMdxComponents = {
  ...defaultMdxComponents,
  Callout,
  Card,
  Cards,
  Tab,
  Tabs,
  StateVsStatelessExplainer,
  KnowledgeTimeExplainer,
  DecisionMemoryLoopExplainer,
  SparkovStateExplainer,
  SparkovBenchmarkChart,
};
