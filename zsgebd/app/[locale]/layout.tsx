<header className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
  <Link href={`/${locale}`} className="text-xl font-bold text-brand">ZSGEBD</Link>
  <nav className="order-last flex w-full justify-between sm:order-none sm:w-auto sm:gap-4">
    {pages.map((p) => <Link key={p} href={`/${locale}/${p}`}>{d[p]}</Link>)}
  </nav>
  <div className="flex gap-4">
    <Link href={`/${locale}/login`}>{locale === "am" ? "ግባ" : "Log in"}</Link>
    <LangSwitch to={locale === "en" ? "am" : "en"} label={d.other} />
  </div>
</header>
