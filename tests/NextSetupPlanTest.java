class NextSetupPlanTest {
 public static void main(String[] args) {
   if (!NextLife.newerRelease("1.9.3", "1.10.0")) throw new AssertionError();
   if (NextLife.newerRelease("1.9.3", "1.9.3")) throw new AssertionError();
   if (NextLife.newerRelease("1.9.3", "1.8.9")) throw new AssertionError();
   if (NextLife.newerRelease("local-nextsetup-abcd", "1.10.0")) throw new AssertionError();
   if (NextLife.newerRelease(null, "1.10.0")) throw new AssertionError();
   if (!NextLife.setupStatus("/api/nextlife/setup/status/nextdesign").contains("\"presence\":\"UNKNOWN\"")) throw new AssertionError();
   String base="/api/nextlife/setup/plan/";
   if (!NextLife.setupPlan(base+"nextai/install").contains("IMAGE_UNVERIFIED")) throw new AssertionError();
   if (!NextLife.setupPlan(base+"nextid/remove").contains("CORE_PROTECTED")) throw new AssertionError();
   if (!NextLife.setupPlan(base+"nextlife/update").contains("RUNNER_NOT_CONNECTED")) throw new AssertionError();
   if (NextLife.setupPlan(base+"nextid%2fother/remove") != null) throw new AssertionError();
   if (!NextLife.setupPlan(base+"nextid/update").contains("\"preserveData\":true")) throw new AssertionError();
 }
}
