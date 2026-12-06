import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { pdPaths } from "@/lib/queries/public-domain";

export default function UsNotFound() {
  return (
    <div className="wrap py-10 md:py-16">
      <div className="bento p-6 md:p-10">
        <p className="tag">404</p>
        <h1 className="text-split mt-3 text-[34px] md:text-[56px]">
          This page left <b>the catalog.</b>
        </h1>
        <p className="mt-3 max-w-[52ch] text-text-2">The film may have been removed from the list, or the link is mistyped.</p>
        <Link href={pdPaths.hub} className={`${buttonClass("accent", "lg")} mt-6`}>
          Free public-domain classics
        </Link>
      </div>
    </div>
  );
}
