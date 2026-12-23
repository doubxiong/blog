import { QuartzEmitterPlugin } from "../types"
import { QuartzComponentProps } from "../../components/types"
import { pageResources, renderPage } from "../../components/renderPage"
import HeaderConstructor from "../../components/Header"
import BodyConstructor from "../../components/Body"
import { FullSlug, getAllSegmentPrefixes, joinSegments, pathToRoot } from "../../util/path"
import { sharedPageComponents, defaultListPageLayout } from "../../../quartz.layout"
import { FullPageLayout } from "../../cfg"
import { defaultProcessedContent } from "../vfile"
import { write } from "./helpers"
import LegacyTagContent from "../../components/LegacyTagContent"
import { LEGACY_TAGS } from "../../components/tagRegistry"

/**
 * 旧标签兼容页（2026-12-23）：标签重构后有些标签不再是任何文章的 tags，
 * Quartz 的 TagPage 不会再为它们生成页面，旧链接就会 404。
 * 这里按 tagRegistry 的 LEGACY_TAGS 补发 /tags/<旧标签>，
 * 若某个旧标签将来重新有文章使用，则让位给 TagPage，不重复发射。
 */
export const LegacyTagPage: QuartzEmitterPlugin = () => {
  const opts: FullPageLayout = {
    ...sharedPageComponents,
    ...defaultListPageLayout,
    pageBody: LegacyTagContent(),
    beforeBody: [],
    afterBody: [],
  }

  const { head: Head, header, beforeBody, pageBody, afterBody, left, right, footer: Footer } = opts
  const Header = HeaderConstructor()
  const Body = BodyConstructor()

  return {
    name: "LegacyTagPage",
    getQuartzComponents() {
      return [
        Head,
        Header,
        Body,
        ...header,
        ...beforeBody,
        pageBody,
        ...afterBody,
        ...left,
        ...right,
        Footer,
      ]
    },
    async *emit(ctx, content, resources) {
      const allFiles = content.map((c) => c[1].data)
      const cfg = ctx.cfg.configuration
      const liveTags = new Set(
        allFiles.flatMap((d) => d.frontmatter?.tags ?? []).flatMap(getAllSegmentPrefixes),
      )

      for (const tag of Object.keys(LEGACY_TAGS)) {
        if (liveTags.has(tag)) continue
        const slug = joinSegments("tags", tag) as FullSlug

        // 整名替换过的系列：旧地址直接跳转，不列文章、不留旧名称在导航里。
        const info = LEGACY_TAGS[tag]
        if (info.redirect && info.alias) {
          const target = "/tags/" + encodeURIComponent(info.alias)
          const base = cfg.baseUrl ? `https://${cfg.baseUrl}` : ""
          const html = [
            "<!DOCTYPE html>",
            `<html lang="zh" dir="ltr"><head><meta charset="utf-8"/>`,
            `<title>${tag}｜${info.alias}</title>`,
            `<meta name="robots" content="noindex,follow"/>`,
            `<link rel="canonical" href="${base}${target}"/>`,
            `<meta http-equiv="refresh" content="0; url=${target}"/>`,
            `</head><body style="margin:0;padding:22vh 24px 0;text-align:center;font-family:Georgia,'Songti SC',serif;line-height:1.9">`,
            `<p style="margin:0;font-size:16px"><a href="${target}" style="color:inherit">${info.alias}</a></p>`,
            `<script>location.replace(${JSON.stringify(target)})</script>`,
            `</body></html>`,
          ].join("")
          yield write({ ctx, content: html, slug, ext: ".html" })
          continue
        }

        const [tree, vfile] = defaultProcessedContent({
          slug,
          frontmatter: { title: tag, tags: [] },
        })
        const externalResources = pageResources(pathToRoot(slug), resources)
        const componentData: QuartzComponentProps = {
          ctx,
          fileData: vfile.data,
          externalResources,
          cfg,
          children: [],
          tree,
          allFiles,
        }
        yield write({
          ctx,
          content: renderPage(cfg, slug, componentData, opts, externalResources),
          slug,
          ext: ".html",
        })
      }
    },
    async *partialEmit() {},
  }
}
