// The data file is the one place the page reads its project list from, so the
// cheapest test worth having is the one that fails when an entry loses a field a
// card renders, repeats an id the grid keys on, or ships a link that is not a URL.

import test from "node:test";
import assert from "node:assert/strict";

import { categories, projects, skillBadges } from "../src/data/portfolio.js";

test("every project carries the fields a card renders", () => {
  assert.ok(Array.isArray(projects) && projects.length >= 10, "the list should hold the shipped projects");
  for (const project of projects) {
    assert.equal(typeof project.id, "number", "id");
    assert.ok(project.title && project.title.trim(), "title for " + project.id);
    assert.ok(project.desc && project.desc.trim(), "desc for " + project.title);
    assert.ok(Array.isArray(project.tags) && project.tags.length, "tags for " + project.title);
    assert.ok(project.type && project.type.trim(), "type for " + project.title);
    assert.ok(/^\d{4}$/.test(String(project.year)), "year for " + project.title);
  }
});

test("ids are unique, because the grid keys on them", () => {
  const ids = projects.map((project) => project.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate id in " + ids.join(", "));
});

test("every link is an absolute URL, and a shot is a local path", () => {
  for (const project of projects) {
    for (const field of ["demo", "code"]) {
      if (!project[field]) continue;
      assert.match(project[field], /^https:\/\//, field + " for " + project.title);
    }
    if (project.shot) {
      assert.match(project.shot, /^\/shots\/[\w-]+\.png$/, "shot for " + project.title);
    }
  }
});

test("each project type has a filter that reaches it", () => {
  const ids = new Set(categories.map((category) => category.id));
  const byType = { "Full Stack": "fullstack", Frontend: "frontend" };
  for (const project of projects) {
    const id = byType[project.type];
    assert.ok(id, "no filter id for type " + project.type);
    assert.ok(ids.has(id), "the filter " + id + " is missing from categories");
  }
});

test("no dash that reads as machine punctuation reaches the page", () => {
  const text = JSON.stringify({ projects, skillBadges, categories });
  assert.ok(!text.includes("\u2014"), "em dash in the page content");
  assert.ok(!text.includes("\u2013"), "en dash in the page content");
});
