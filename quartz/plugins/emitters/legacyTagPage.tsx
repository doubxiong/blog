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
