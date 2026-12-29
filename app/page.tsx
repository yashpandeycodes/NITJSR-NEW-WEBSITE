import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f8] text-[#111111] font-sans">
      <header className="border-b border-[#dcdcdc] bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-4 sm:gap-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/nit_logo.png"
            alt="NIT Jamshedpur Logo"
            className="h-14 w-14 shrink-0 object-contain invert sm:h-16 sm:w-16"
          />
          <div className="min-w-0 leading-snug">
            <h1 className="text-[18px] font-semibold text-[#0052a5] sm:text-[22px]">
              Department Admin Portal
            </h1>
            <p className="text-[12px] text-[#222222] sm:text-[13px]">
              National Institute of Technology Jamshedpur
            </p>
            <p className="mt-0.5 text-[10px] text-[#555555] sm:text-[11px]">
              An Institute of National Importance
            </p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-4xl">
          <section
            aria-labelledby="welcome-heading"
            className="border border-[#c8c8c8] bg-white"
          >
            <div className="border-b-4 border-[#0052a5] px-5 py-6 sm:px-8 sm:py-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#555555]">
                NIT Jamshedpur · Faculty workspace
              </p>
              <h2
                id="welcome-heading"
                className="mt-2 text-[24px] font-semibold leading-tight text-[#0052a5] sm:text-[30px]"
              >
                Welcome to the Department Admin Portal
              </h2>
              <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-[#444444] sm:text-[15px]">
                Open a department workspace to review and manage its
                information, academic details, faculty, notices, and alumni.
              </p>
            </div>

            <div className="flex flex-col gap-4 bg-[#f8f9fa] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <div>
                <h3 className="text-[16px] font-semibold text-[#222222]">
                  Department directory
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-[#555555]">
                  Find a department and open its workspace.
                </p>
              </div>
              <Link
                href="/admin/department"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-[#2e6da4] bg-[#337ab7] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#286090] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#286090]/40 sm:w-auto"
              >
                Open Departments Directory
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </section>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-[#555555]">
            Front-end preview. Institute sign-in and shared data will connect
            to the existing backend later.
          </p>
        </div>
      </main>

      <footer className="w-full px-3 pb-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl border border-[#cccccc] bg-white px-4 py-3 text-center text-[11px] text-[#444444]">
          Copyright &copy; 2026,{" "}
          <span className="font-semibold text-[#0052a5]">
            National Institute of Technology, Jamshedpur.
          </span>{" "}
          <span className="text-[#337ab7]">All Rights Reserved.</span>
        </div>
      </footer>
    </div>
  );
}
