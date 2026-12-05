"use client";

import { useState } from "react";
import DeskLink from "@/components/DeskLink";

const notes = [
  "You make a room feel like home.",
  "I still remember that playlist you made me.",
  "Your laugh gives away every surprise.",
];

export default function HeroSection() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(notes.length - 1);
  function toggle() {
    if (!open) setIndex((index + 1) % notes.length);
    setOpen(!open);
  }
  return (
    <section className="wrap hero">
      <div className="hero-copy">
        <p className="kicker">
          <i /> Anonymous messaging
        </p>
        <h1>
          Say it
          <br />
          <em>unsigned.</em>
        </h1>
        <p className="lede">
          Give your friends a place to leave honest notes, quiet confessions,
          and the things they never say out loud.
        </p>
        <div className="hero-actions">
          <DeskLink />
          <a className="text-link" href="#how-it-works">
            How it works <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
      <button
        className="mail-stage"
        data-open={open}
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? "Close the sample letter" : "Open a sample letter"}
      >
        <span className="stage-top">
          <span>Inkognito post</span>
          <span>✳</span>
        </span>
        <span className="mail-stack" aria-hidden>
          <span className="back-sheet" />
          <span className="envelope">
            <span className="envelope-face">
              <span className="air-label">Air mail</span>
              <span className="postage">
                <b>✦</b>
                <small>INK POST</small>
              </span>
              <span className="cancel-mark">
                INKOGNITO
                <br />• POST •
              </span>
              <span className="address">
                <small>Deliver to</small>
                <em>You.</em>
              </span>
              <span className="env-bottom">
                <span>From: Anonymous</span>
                <span className="barcode" />
              </span>
            </span>
          </span>
          <span className="sample-letter">
            <small>Dear you,</small>
            <em>{notes[index]}</em>
            <small>— Anonymous</small>
          </span>
        </span>
        <span className="stage-bottom">
          <span className="stage-dot" />
          {open ? "Close letter" : "Open a sample letter"}{" "}
          <b>{open ? "↙" : "↗"}</b>
        </span>
        <span className="sr-only" aria-live="polite">
          {open && notes[index]}
        </span>
      </button>
    </section>
  );
}
