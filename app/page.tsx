import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111] font-sans">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-10 flex-1">
        {/* Official NIT Jamshedpur Header */}
        <div className="flex items-center gap-5 sm:gap-10 pb-6 border-b border-[#dcdcdc]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/nit_logo.png"
            alt="NIT Jamshedpur Logo"
            className="h-18 w-18 sm:h-20 sm:w-20 object-contain invert shrink-0"
          />
          <div className="leading-snug">
            <h1 className="text-[24px] sm:text-[28px] font-normal text-[#0052a5]">
              Department Admin Portal
            </h1>
            <p className="text-[13.5px] sm:text-[15px] text-[#111111]">
              National Institute of Technology Jamshedpur, Jamshedpur
            </p>
            <p className="text-[11px] sm:text-[12px] text-[#333333]">
              An Institute of National Importance Established by Government of India
            </p>
          </div>
        </div>

        {/* Classic Right-Aligned Portal Box (inspired by Student Academic Portal login) */}
        <div className="mt-10 flex justify-center md:justify-end">
          <div className="w-full max-w-md space-y-3">
            <h2 className="text-[20px] font-normal text-[#111111] border-b border-[#cccccc] pb-1.5">
              Portal Access
            </h2>
            <table className="w-full border-collapse text-[13px]">
              <tbody>
                <tr className="border-b border-[#e5e5e5]">
                </tr>
                <tr className="border-b border-[#e5e5e5]">
                  <td className="py-2.5 pr-4 font-bold text-right text-[#222222]">
                    Mode
                  </td>
                  <td className="py-2.5 text-[#111111]">
                    Official Content Management (Demo)
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/admin/department"
                className="inline-block bg-[#337ab7] hover:bg-[#286090] text-white border border-[#2e6da4] rounded-[2px] px-4 py-1.5 text-[13px]"
              >
                Open Departments Directory
              </Link>
            </div>

            <div className="bg-[#337ab7] text-white text-center text-[12px] font-bold px-3 py-2">
              Authorized Faculty &amp; Head of Department Access Only.
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full px-0 sm:px-3 pb-4">
        <div className="w-full max-w-6xl mx-auto border border-[#cccccc] bg-[#fafafa] px-4 py-3 text-center text-[12px] text-[#222222]">
          Copyright &copy; 2026,{" "}
          <span className="font-bold text-[#0052a5]">
            National Institute of Technology, Jamshedpur.
          </span>{" "}
          <span className="text-[#337ab7]">All Rights Reserved.</span>
        </div>
      </footer>
    </div>
  );
}
