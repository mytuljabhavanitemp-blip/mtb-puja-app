'use client';

import { Hero } from "@/components/home/Hero";
import { Skeleton } from "boneyard-js/react";

export default function Loading() {
  return (
    <>
      <Hero />
      <Skeleton name="puja-list" loading={true}>
        <div />
      </Skeleton>
    </>
  );
}
