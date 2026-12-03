import { useEffect } from "react";
import { FACILITY_META, GASES, HINJ_MJ_MAX, HINJ_MJ_MIN, KNOWN_POINTS } from "../facility";
import { goLayer } from "../layer";
import { MODEL_REF_IDS } from "../refs";
import { SOLVE_NX, SOLVE_NY } from "../solveBody";
import { Eq } from "./Eq";
import { LayerBar } from "./LayerBar";
import { FigCeaExit, FigMap, FigSlit } from "./ModelFigs";
import { BugReportLink, RefsList } from "./RefsList";

const IPG6 = FACILITY_META["IPG6-S"];
const HEO2_LABEL = GASES.find((g) => g.id === "HeO2")?.label ?? "He/O2";
const THESIS_POINTS = KNOWN_POINTS.filter((k) => k.facility === "IPG6-S" && k.hinj != null)
  .map((k) => k.hinj)
  .join(", ");

export function ModelPage() {
  useEffect(() => {
    document.title = "Plasma wind tunnel · Model";
  }, []);
  return (
    <div className="paper paper-scroll">
      <header className="paper-bar">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            goLayer("thesis");
          }}
        >
          Plasma wind tunnel
        </a>
        <span>Model</span>
      </header>
      <div className="paper-layers">
        <LayerBar current="manual" />
      </div>
      <article className="paper-body">
        <h1>Thesis model</h1>
        <p className="lede">
          This app implements the modelling method of the master thesis <i>Experimental Method for Replicating
          Aerobraking Conditions in a Plasma Wind Tunnel</i> (K.-H. Duveneck, IRS-21-S-088, Institute of Space Systems,
          University of Stuttgart, May 2022). This page summarises the thesis question and method, shows how the app
          computes them, and lists what the model leaves out.
        </p>

        <h2>1. The question</h2>
        <p>
          ESA’s EnVision probe will lower its Venus orbit by aerobraking through the upper atmosphere, where atomic
          oxygen (AO) is present. AO oxidises the outer layer of multi-layer insulation (MLI) and changes its optical
          properties, so the MLI has to be tested on the ground first. The thesis asks which inductive plasma generator
          operating point, and which position in the vacuum chamber behind it, can reproduce the aerobraking exposure
          for those material tests. It also asks which flight parameters a plasma wind tunnel can match and which it
          cannot.
        </p>
        <p>
          The thesis is a modelling and literature study. When it was written, the plume of the chosen generator,
          IPG6-S, had not been characterised experimentally. The model predicts the test environment so that this
          characterisation and the later material tests can be planned. It is not a record of measurements.
        </p>

        <h2>2. What aerobraking at Venus imposes</h2>
        <p>Thesis chapter 3 derives the flight environment from the EnVision orbit and the Venus atmosphere:</p>
        <table className="tbl">
          <tbody>
            <tr>
              <th>Perigee speed</th>
              <td>about 10&nbsp;km/s (vis-viva, perigee about 250&nbsp;km after orbit insertion)</td>
            </tr>
            <tr>
              <th>Heat-flux limit</th>
              <td>7&nbsp;kW/m² on spacecraft surfaces (ESA)</td>
            </tr>
            <tr>
              <th>Lowest altitude</th>
              <td>
                about 135&nbsp;km, where ½&nbsp;ρ<sub>∞</sub>U<sub>∞</sub>³ reaches the limit (ρ<sub>∞</sub> ≈
                1.4×10<sup>−8</sup>&nbsp;kg/m³), close to Magellan’s 120–140&nbsp;km
              </td>
            </tr>
            <tr>
              <th>Flow regime</th>
              <td>
                Kn &gt; 1 for <i>L</i> = 3.5&nbsp;m: transitional at 135–145&nbsp;km, free-molecular (Kn &gt; 10) above
              </td>
            </tr>
            <tr>
              <th>Gas at the surface</th>
              <td>free-stream composition (“as-is” flow); no shock-layer chemistry at these Knudsen numbers</td>
            </tr>
            <tr>
              <th>AO fluence</th>
              <td>5×10<sup>21</sup>&nbsp;cm<sup>−2</sup> including margins (ESA)</td>
            </tr>
            <tr>
              <th>AO impact energy</th>
              <td>about 8.3&nbsp;eV at 10&nbsp;km/s</td>
            </tr>
          </tbody>
        </table>
        <p>
          In free-molecular flow the surface heat flux approaches the free-stream kinetic energy flux, and each particle
          hits the surface with the vehicle speed:
        </p>
        <Eq math={"\\dot q_\\infty=\\tfrac12\\,\\rho_\\infty U_\\infty^{3},\\qquad E_\\mathrm{kin}=\\tfrac12\\, m\\, U_\\infty^{2}"} num="(1)" />
        <p>
          ESA’s fluence and heat-flux values come from its statement of work for the EnVision MLI tests, as cited in the
          thesis. The thesis adds a test-time goal of at most three hours, which needs an AO flux of at least
          4.63×10<sup>17</sup>&nbsp;cm<sup>−2</sup>s<sup>−1</sup>:
        </p>
        <Eq math={"t=\\dfrac{\\Phi_\\mathrm{O}}{\\Gamma_\\mathrm{O}},\\qquad \\Phi_\\mathrm{O}=5\\times10^{21}\\ \\mathrm{cm^{-2}}"} num="(2)" />

        <h2>3. What a plasma wind tunnel can match</h2>
        <p>
          The thesis keeps AO as the test species. Heavier CO and CO<sub>2</sub> would hit harder in flight, but they
          would lower the jet speed in a tunnel. Charged particles are absent in flight, so the tunnel should not add
          them. The result of the thesis, parameter by parameter:
        </p>
        <table className="tbl">
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Flight</th>
              <th>IPG6-S, thesis prediction</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>AO fluence</th>
              <td>5×10<sup>21</sup>&nbsp;cm<sup>−2</sup></td>
              <td>reachable in a reasonable test time</td>
            </tr>
            <tr>
              <th>Heat flux</th>
              <td>≤ 7&nbsp;kW/m²</td>
              <td>respected at suitable distances</td>
            </tr>
            <tr>
              <th>Regime</th>
              <td>Kn &gt; 1</td>
              <td>transitional to free-molecular in the chamber</td>
            </tr>
            <tr>
              <th>Ions</th>
              <td>none</td>
              <td>avoidable at equilibrium</td>
            </tr>
            <tr>
              <th>AO energy</th>
              <td>about 8.3&nbsp;eV</td>
              <td>not matched: up to about 2&nbsp;eV with O<sub>2</sub>, 3.8&nbsp;eV with He/O<sub>2</sub></td>
            </tr>
          </tbody>
        </table>
        <p>
          So the method replicates dose (fluence) within the thermal limit in the right flow regime, with clean AO. It
          does not replicate impact energy. That gap may make a test underestimate the chemical effect of AO even when
          the fluence is right.
        </p>
        <p>
          IPG6-S was chosen because it runs at low mass flow and low pressure, and because an inductive source has no
          electrodes to erode and contaminate the flow. Its geometry is <i>D</i>
          <sub>c</sub> = {IPG6.dc}&nbsp;mm, <i>D</i>
          <sub>t</sub> = {IPG6.dt}&nbsp;mm, <i>D</i>
          <sub>e</sub> = {IPG6.de}&nbsp;mm (de Laval nozzle). The baseline working gas is pure O<sub>2</sub>. CO
          <sub>2</sub> would add recombination heating and could deposit carbon on sensors and samples.
        </p>

        <h2>4. Method, step 1: the generator as a CEA rocket chamber</h2>
        <p>
          NASA CEA’s rocket problem treats the generator as a plenum of hot gas with assigned specific enthalpy{" "}
          <i>h</i>
          <sub>inj</sub> and pressure <i>p</i>
          <sub>inj</sub>, expanding at chemical equilibrium through a choked throat to the nozzle exit (thesis 4.3.1).
          CEA returns composition, temperature, pressure and density at chamber, throat and exit. Choking fixes the mass
          flow for every (<i>h</i>
          <sub>inj</sub>, <i>p</i>
          <sub>inj</sub>) pair:
        </p>
        <Eq math={"\\dot m=\\rho_t\\, u_t\\, A_t,\\qquad M_t=1"} num="(3)" />
        <p>
          Read the other way round, measured ṁ and <i>p</i>
          <sub>inj</sub> give <i>h</i>
          <sub>inj</sub> and the equilibrium composition. That is how the thesis turns facility readings into an
          operating point. Sweeping <i>h</i>
          <sub>inj</sub> and <i>p</i>
          <sub>inj</sub> gives the characteristics field (thesis Fig. 5.1). For pure O<sub>2</sub> in IPG6-S its ṁ
          isolines kink at about 2, 21 and 28&nbsp;MJ/kg: dissociation runs from about 2 to 21&nbsp;MJ/kg and
          ionisation starts near 28&nbsp;MJ/kg.
        </p>
        <FigCeaExit />
        <p>
          The thesis checked this step against literature data for the larger IPG3 (O<sub>2</sub>, operating points
          O#01 and O#02 of Massuti-Ballester) and IPG4 (CO<sub>2</sub>, Burghaus et al.). Its conclusion: CEA is a good
          first approximation of the generator’s specific enthalpy. It cannot model the non-equilibrium flow of a real
          plasma generator and may underestimate dissociated and charged fractions.
        </p>

        <h2>5. Method, step 2: collisionless jet into the chamber</h2>
        <p>
          At low pressure and mass flow the IPG6-S exit flow is transitional to free-molecular, so the thesis treats the
          expansion into the vacuum chamber as collisionless (thesis 4.3.2). It uses the kinetic-theory solution of
          Khasawneh, Cai and Liu for a 2-D planar jet from a slit. The exit state from CEA is a drifting Maxwellian at
          temperature <i>T</i>
          <sub>0</sub>, speed <i>U</i>
          <sub>0</sub> and number density <i>n</i>
          <sub>0</sub>. The round IPG exit is applied as a slit of half-height
        </p>
        <Eq math={"H=D_e/2"} num="(4)" />
        <p>with speed ratio and lip angles</p>
        <Eq math={"S_0=\\dfrac{U_0}{\\sqrt{2RT_0}}"} num="(5)" />
        <Eq
          math={
            "\\begin{aligned}\\theta_1 &= \\operatorname{atan2}(Y-H,\\,X),\\\\ \\theta_2 &= \\operatorname{atan2}(Y+H,\\,X)\\end{aligned}"
          }
          num="(6)"
        />
        <FigSlit />
        <p>
          Density, velocity and temperature at any point (<i>X</i>, <i>Y</i>) are moments over [θ<sub>1</sub>, θ
          <sub>2</sub>]. The chemistry API evaluates the thesis Eqs. (4.2)–(4.5) in the regrouped integrand form of Cai
          &amp; Cai (2021), with <i>t</i> = <i>S</i>
          <sub>0</sub> cos θ:
        </p>
        <Eq
          math={
            "\\begin{aligned}A(t)&=1+\\sqrt{\\pi}\\, t\\, e^{t^{2}}\\bigl[1+\\operatorname{erf}(t)\\bigr]\\\\ B(t)&=t+\\sqrt{\\pi}\\bigl(\\tfrac12+t^{2}\\bigr)e^{t^{2}}\\bigl[1+\\operatorname{erf}(t)\\bigr]\\\\ C(t)&=\\tfrac34+\\tfrac12 t^{2}\\\\ &\\quad+\\sqrt{\\pi}\\bigl(t+\\tfrac12 t^{3}\\bigr)e^{t^{2}}\\bigl[1+\\operatorname{erf}(t)\\bigr]\\end{aligned}"
          }
          num="(7)"
        />
        <Eq math={"\\dfrac{n}{n_0}=\\dfrac{e^{-S_0^{2}}}{2\\pi}\\int_{\\theta_1}^{\\theta_2} A\\,d\\theta"} num="(8)" />
        <Eq
          math={
            "\\dfrac{U}{\\sqrt{2RT_0}}=\\dfrac{n_0}{n}\\,\\dfrac{e^{-S_0^{2}}}{2\\pi}\\int_{\\theta_1}^{\\theta_2} B\\cos\\theta\\,d\\theta"
          }
          num="(9)"
        />
        <Eq
          math={
            "\\begin{aligned}\\dfrac{V}{\\sqrt{2RT_0}}&=\\dfrac{n_0}{n}\\,\\dfrac{\\gamma_3(\\theta_1)-\\gamma_3(\\theta_2)}{4\\sqrt{\\pi}},\\\\ \\gamma_3(\\theta)&=e^{-S_0^{2}\\sin^{2}\\theta}\\cos\\theta\\\\ &\\quad\\times\\bigl[1+\\operatorname{erf}(S_0\\cos\\theta)\\bigr]\\end{aligned}"
          }
          num="(10)"
        />
        <Eq
          math={
            "\\dfrac{T}{T_0}=\\dfrac{2}{3}\\,\\dfrac{n_0}{n}\\,\\dfrac{e^{-S_0^{2}}}{\\pi}\\int_{\\theta_1}^{\\theta_2} C\\,d\\theta-\\dfrac{U^{2}+V^{2}}{3RT_0}"
          }
          num="(11)"
        />
        <p>
          The factor e<sup>−S0²</sup> is applied inside the integrand so every term stays bounded. The integrals use
          Gauss–Legendre quadrature, and <i>T</i>/<i>T</i>
          <sub>0</sub> is clipped at 0. The thesis checked its implementation against a published case of Cai and Boyd
          (thesis Fig. 4.8). It then used the centreline (<i>Y</i> = 0) for its parametric study and noted that the 2-D
          field also locates test positions off the axis.
        </p>

        <h2>6. Thesis results</h2>
        <p>
          <b>Pure O</b>
          <sub>
            <b>2</b>
          </sub>
          <b>.</b> Three operating points at <i>p</i>
          <sub>inj</sub> = 100&nbsp;Pa and <i>h</i>
          <sub>inj</sub> = 15, 23 and 30&nbsp;MJ/kg. Along the centreline the chamber flow is transitional to
          free-molecular, and the free-molecular boundary moves toward the nozzle as enthalpy rises. The ESA fluence is
          reachable in a reasonable time. At 1&nbsp;m from the exit the 7&nbsp;kW/m² limit is not reached below
          30&nbsp;MJ/kg. Because the fluence is reached quickly at the heat-flux limit, the thesis suggests diluting the
          AO to test longer at the same flux limits. AO energy stays at about 2&nbsp;eV or below.
        </p>
        <p>
          <b>He/O</b>
          <sub>
            <b>2</b>
          </sub>
          <b>.</b> Helium is inert and light, so it raises the exit speed, the same principle as hydrogen-rich rocket
          combustion. At 55&nbsp;% O<sub>2</sub> / 45&nbsp;% He by mass and <i>h</i>
          <sub>inj</sub> = 34&nbsp;MJ/kg, the 180-minute fluence line and the 7&nbsp;kW/m² line nearly coincide. AO
          energy reaches about 3.8&nbsp;eV without charged particles, assuming equilibrium and equal particle speeds.
        </p>
        <p>
          <b>Catalytic sensor.</b> The thesis assesses a two-sensor probe inspired by Steinbeck’s (P)HLUX concept. It
          uses two RTDs, one with a low-catalytic and one with a high-catalytic coating for O recombination. The surface
          heat flux is modelled as kinetic plus thermal plus recombination energy, and a radiative equilibrium gives
          each surface temperature. The temperature difference between the two sensors measures the AO flux. Emissivity
          and recombination coefficients are uncertain, so the thesis gives sensitivities and says the probe must be
          calibrated. For the He/O<sub>2</sub> point the predicted difference is about 9&nbsp;K.
        </p>
        <p>
          <b>Next steps named in the thesis.</b> Find a stable IPG6-S operating point, design and calibrate the sensor,
          characterise the chamber and validate the model, then expose the material and analyse it without breaking
          vacuum.
        </p>

        <h2>7. How the app implements it</h2>
        <p>
          <b>Setup.</b> Generator IPG6-S (default), IPG4, IPG3 or Custom <i>D</i>
          <sub>c</sub>/<i>D</i>
          <sub>t</sub>/<i>D</i>
          <sub>e</sub>. Named gases or a Custom mole-fraction mix of O<sub>2</sub>, N<sub>2</sub>, CO<sub>2</sub>, He
          and Ar. <i>MFC + pinj</i> inverts measured ṁ and <i>p</i>
          <sub>inj</sub> to <i>h</i>
          <sub>inj</sub> with repeated CEA calls (the thesis read-back of Eq. 3). <i>Assigned hinj</i> runs a given{" "}
          <i>h</i>
          <sub>inj</sub> ({HINJ_MJ_MIN}–{HINJ_MJ_MAX}&nbsp;MJ/kg). Slider ranges are editor limits, not facility
          ratings. The Known points load the thesis IPG6-S points ({THESIS_POINTS}&nbsp;MJ/kg at 100&nbsp;Pa) and the
          IPG3 O#01 and IPG4 Burghaus validation points. The live solver does not reproduce the thesis tables exactly,
          so treat these points as a comparison, not a re-run.
        </p>
        <p>
          The <i>{HEO2_LABEL}</i> preset is by mole and is not the thesis mixture. For the thesis 55/45 mass mix, use
          Custom with about 0.133 O<sub>2</sub> and 0.867 He by mole.
        </p>
        <p>
          <b>Chemistry.</b> NASA CEA runs remotely in the chemistry API, not in the browser. Every solve uses the
          equilibrium rocket problem with ions enabled (ions are turned off only if that run fails) and freezes the
          exit composition into the jet. <i>T</i>
          <sub>0</sub> is the exit translational temperature, not the chamber temperature. <i>h</i>
          <sub>inj</sub> is CEA’s local specific enthalpy of the assumed equilibrium state, not a cavity-calorimeter
          bulk measurement. After a solve the header strip shows <i>h</i>
          <sub>inj</sub>, <i>n</i>
          <sub>0</sub>, power ṁ·<i>h</i>
          <sub>inj</sub>, exit <i>T</i> and <i>U</i>, exit mole fractions <i>x</i>
          <sub>O</sub> and <i>x</i>
          <sub>e</sub>, <i>E</i>
          <sub>O</sub> on the axis at the exit plane, and ṁ.
        </p>
        <p>
          <b>Plume.</b> Every solve requests the collisionless jet of section 5 on a {SOLVE_NX}×{SOLVE_NY} grid, 0–2
          &nbsp;m downstream and ±1&nbsp;m across. Colour and isolines show one field: <i>T</i>/<i>T</i>
          <sub>0</sub>, <i>n</i>/<i>n</i>
          <sub>0</sub>, <i>h</i>
          <sub>tot</sub>, <i>U</i>, M or <i>E</i>. The full-jet picture mirrors the planar solution about <i>y</i> = 0.
          It is not an axisymmetric solution. Tapping places a station, a field sample at (<i>x</i>, <i>y</i>) and not
          a probe body. The station reads these quantities from the grid:
        </p>
        <Eq
          math={
            "\\begin{gathered}E=\\tfrac12\\,\\bar m\\,U^{2},\\qquad E_\\mathrm{O}=\\tfrac12\\, m_\\mathrm{O}\\,U^{2},\\\\ e_\\mathrm{th}=\\tfrac32\\, kT\\end{gathered}"
          }
          num="(12)"
        />
        <Eq math={"p_\\mathrm{ram}=n\\,\\bar m\\,U^{2},\\qquad q_\\mathrm{inc}=\\tfrac12\\, n\\,\\bar m\\,U^{3}"} num="(13)" />
        <Eq
          math={
            "\\mathrm{Kn}=\\dfrac{\\lambda}{H}=\\dfrac{\\mathrm{Kn}_\\mathrm{exit}}{n/n_0},\\qquad \\lambda=\\dfrac{1}{\\sqrt2\\,\\pi d^{2} n}"
          }
          num="(14)"
        />
        <Eq
          math={
            "\\begin{gathered}h_\\mathrm{tot}\\approx h_\\mathrm{ref}+(h_\\mathrm{exit}-h_\\mathrm{ref})\\,\\dfrac{T}{T_0}+\\tfrac12 U^{2},\\\\ M=\\dfrac{U}{\\sqrt{\\gamma_e R T}}\\end{gathered}"
          }
          num="(15)"
        />
        <p>
          Here <i>U</i> is the local speed √(<i>U</i>²+<i>V</i>²), <i>m̄</i> the mean exit molecular mass, <i>d</i> a
          mole-weighted hard-sphere diameter of the exit species, and γ<sub>e</sub> the exit isentropic exponent.{" "}
          <i>q</i>
          <sub>inc</sub> is the thesis free-stream kinetic energy flux, Eq. (1). It is an incident flux, not a wall
          heat load. <i>E</i>
          <sub>O</sub> is the thesis AO energy measure (oxygen-atom mass with the local speed). The app’s Kn uses the
          slit half-height <i>H</i>. The thesis chamber plots used <i>L</i> = 0.04&nbsp;m = <i>D</i>
          <sub>e</sub>, so for IPG6-S the app’s Kn is twice the thesis value at the same point.
        </p>
        <p>
          <b>Map.</b> One CEA sweep of <i>h</i>
          <sub>inj</sub> ({HINJ_MJ_MIN}–{HINJ_MJ_MAX}&nbsp;MJ/kg) at the current <i>p</i>
          <sub>inj</sub> as reference gives the characteristics field. At fixed <i>h</i>
          <sub>inj</sub> the composition depends only weakly on pressure, so the app scales the mass flow linearly:
        </p>
        <Eq math={"\\dot m\\approx k(h)\\,p_\\mathrm{inj},\\qquad k(h)=\\dot m(h,p_\\mathrm{ref})/p_\\mathrm{ref}"} num="(16)" />
        <p>
          Solid lines are constant ṁ and dashed lines constant ṁ·<i>h</i>
          <sub>inj</sub>. Kinks returned by the sweep are marked, and the plot below shows chamber composition against{" "}
          <i>h</i>
          <sub>inj</sub>, the analogue of thesis Figs. 5.1 and 5.2. <i>Run this point</i> solves the picked (
          <i>p</i>
          <sub>inj</sub>, <i>h</i>
          <sub>inj</sub>) in assigned-enthalpy mode.
        </p>
        <FigMap />

        <h2>8. Thesis test metrics from a station</h2>
        <p>
          The app does not compute AO flux or time to fluence. With the frozen exit composition they follow from the
          station and the header strip:
        </p>
        <Eq
          math={
            "\\begin{gathered}\\Gamma_\\mathrm{O}=x_\\mathrm{O}\\,\\dfrac{n}{n_0}\\,n_0\\,U,\\\\ t=\\dfrac{5\\times10^{21}\\ \\mathrm{cm^{-2}}}{\\Gamma_\\mathrm{O}}\\end{gathered}"
          }
          num="(17)"
        />
        <p>
          Convert Γ<sub>O</sub> from m<sup>−2</sup>s<sup>−1</sup> to cm<sup>−2</sup>s<sup>−1</sup> by dividing by 10
          <sup>4</sup>. When comparing with the 7&nbsp;kW/m² limit, note that <i>q</i>
          <sub>inc</sub> is only the kinetic part of the thesis surface heat flux. Thermal energy and recombination add
          to it.
        </p>

        <h2>9. Beyond the thesis, and not in this build</h2>
        <ul>
          <li>
            Added beyond the thesis: live ṁ + <i>p</i>
            <sub>inj</sub> inversion, Custom geometry and gas mixes, a station anywhere in the 2-D field, and the Map
            shortcut of Eq. (16).
          </li>
          <li>
            The chemistry API also has an automatic mode. It switches to a sudden-freeze closure when Kn
            <sub>exit</sub> = λ/<i>H</i> &lt; 0.05 and draws a Crist/Addy Mach-disk overlay only when{" "}
            <span className="mono">shock_applied</span> is true. The freeze is an engineering closure, not a
            Navier–Stokes or DSMC solution. This build never requests it: every solve is collisionless, with no tank
            back-pressure and no probe body, so no shocks are drawn.
          </li>
          <li>
            Not computed: AO flux and time to fluence, total wall heat flux with thermal and catalytic terms, surface
            equilibrium temperature, and the sensor Δ<i>T</i>.
          </li>
        </ul>

        <h2>10. Limits and assumptions</h2>
        <ul>
          <li>
            Chemical equilibrium in chamber and nozzle. A real inductive plasma is not in equilibrium, and CEA may
            underestimate dissociation and ionisation.
          </li>
          <li>The exit composition is frozen. The jet has no chemistry and no recombination.</li>
          <li>
            Collisionless jet: no collisions, no back-pressure, no shocks. It needs a rarefied exit. The IPG3 and IPG4
            points are near-continuum at the exit (station Kn there is far below 0.05), so their plume is outside the
            model. The thesis used them only to check CEA’s enthalpy.
          </li>
          <li>
            A planar slit stands in for a round nozzle. On the axis the planar density falls roughly as 1/<i>x</i>,
            while a round jet falls faster, closer to 1/<i>x</i>². Far-field <i>n</i>, AO flux and <i>q</i>
            <sub>inc</sub> are therefore likely too high for the real nozzle.
          </li>
          <li>
            The exit is uniform at <i>T</i>
            <sub>0</sub>, <i>U</i>
            <sub>0</sub>, <i>n</i>
            <sub>0</sub>, with no boundary layer or lip effects.
          </li>
          <li>
            Power is ṁ·<i>h</i>
            <sub>inj</sub>, the enthalpy carried by the flow, not anode power. Coupling efficiency is not modelled. For
            CO<sub>2</sub>, CEA’s absolute <i>h</i>
            <sub>inj</sub> starts from a negative reference (about −8.9&nbsp;MJ/kg at room temperature, thesis 4.3.1), so
            ṁ·<i>h</i>
            <sub>inj</sub> is smaller than the enthalpy actually added.
          </li>
          <li>
            Neither the thesis model nor this app has been validated against IPG6-S plume measurements. The equations
            follow the published solution, but the facility data to test them against did not exist when the thesis
            was written.
          </li>
        </ul>

        <h2>11. References</h2>
        <RefsList ids={MODEL_REF_IDS} />
        <p className="paper-foot">
          Plasma wind tunnel returns to Setup. Plume (i) links here as Model. <BugReportLink />
        </p>
      </article>
    </div>
  );
}
