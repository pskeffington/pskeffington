<div align="center">

<img src="assets/scholarly-banner.svg" alt="Paul A. Skeffington — research engineering and biomedical data science" width="100%" />

<p><strong>Paul A. Skeffington, MS, MPH</strong></p>
<p><em>Biomedical data science · Applied mathematics · Public-health research · Scientific software</em></p>
<p>Research methods and computing systems developed to make complex evidence more reproducible, interpretable, and useful.</p>
<p><a href="https://www.skeffington.us/">Research portfolio</a> · <a href="https://github.com/pskeffington/pauls_notes">Methods library</a> · <a href="https://github.com/pskeffington?tab=repositories">Public repositories</a></p>
<p><a href="#research-focus">Research</a> · <a href="#selected-research-and-software">Selected work</a> · <a href="#scholarship-and-research-outputs">Scholarship</a> · <a href="#research-practice">Methods</a> · <a href="#academic-record">Academic record</a></p>

</div>

---

## Research focus

Research and systems engineering integrate quantitative methods, biomedical inquiry, and public-health infrastructure. Academic preparation spans mathematics, information technology, applied economics, and public health, with graduate study in health data science in progress.

The portfolio concentrates on **computational oncology and longitudinal data**, **biomedical statistics and reproducible methods**, and **scientific information systems**. Research questions, data provenance, validation procedures, and the maturity of each output take precedence over repository activity or promotional metrics.

## Selected research and software

<p align="center">
  <a href="https://github.com/pskeffington/CART-TRACE"><img src="assets/projects/cart-trace.svg" width="256" alt="CART-TRACE — longitudinal clinical data methods; open project repository" /></a>
  <a href="https://github.com/pskeffington/pauls_notes"><img src="assets/projects/pauls-notes.svg" width="256" alt="Paul's Notes — computational oncology and biomedical statistics; open methods library" /></a>
  <a href="https://github.com/pskeffington/arch_notebook"><img src="assets/projects/arch-notebook.svg" width="256" alt="Arch Notebook — network, source, and provenance analysis; open software repository" /></a>
</p>

**[CART-TRACE](https://github.com/pskeffington/CART-TRACE)** — A synthetic-first research method for reconstructing hospital level-of-care trajectories in the 30 days following CAR T-cell infusion. The principal contribution is deterministic temporal representation with explicit source traceability, missingness, and validation. [Research thesis](https://github.com/pskeffington/CART-TRACE/blob/main/THESIS.md) · [Documented evidence and limitations](https://github.com/pskeffington/CART-TRACE#current-status). *Public scholarly package frozen on synthetic data; governed clinical-data validation is separate.*

**[Paul's Notes](https://github.com/pskeffington/pauls_notes)** — A modular, public reference for biomedical statistics, computational oncology, genomics, scientific programming, and methodological interpretation. [Browse by research task](https://github.com/pskeffington/pauls_notes/blob/main/docs/NAVIGATION.md) · [Computational oncology manuscript](https://github.com/pskeffington/pauls_notes/blob/main/oncology/README.md). *Teaching and methods materials; the textbook manuscript is not peer reviewed.*

**[Arch Notebook](https://github.com/pskeffington/arch_notebook)** — A native Rust environment for relationship analysis, longitudinal SQLite snapshots, source reconciliation, and provenance-aware interchange. [Architecture, status, and limitations](https://github.com/pskeffington/arch_notebook) · [Build workflow](https://github.com/pskeffington/arch_notebook/actions/workflows/build.yml) <a href="https://github.com/pskeffington/arch_notebook/actions/workflows/build.yml"><img src="https://github.com/pskeffington/arch_notebook/actions/workflows/build.yml/badge.svg?branch=main" alt="Arch Notebook main-branch build status" /></a>. *Implementation and platform build records are distinct from production or external-system acceptance.*

### Additional investigations

| Program | Research purpose and present boundary |
| --- | --- |
| **[ECG Denoising](https://github.com/pskeffington/ECG-denoising)** | Reproducible non-clinical signal-processing benchmarks using public PhysioNet data. Executable pathway documented; full comparative freeze and morphology review pending. |
| **[Research Template](https://github.com/pskeffington/Research-Template)** | Reusable study scaffolding for statistics, figures, and baseline ML. [Synthetic demonstration and quick start](https://github.com/pskeffington/Research-Template/blob/main/docs/QUICKSTART.md); restricted-data access is governed separately. |
| **[Alternative Water Systems](https://github.com/pskeffington/WASH)** | Public-health engineering research on modular water access, passive collection, treatment, and field-verification methods. Prototype designs; no independently verified potable-water performance is claimed. |

## Scholarship and research outputs

| Work | Form and status |
| --- | --- |
| **[Financial Preparedness, Birth-Control Education, and Family Formation in the NLSY79](https://doi.org/10.13140/RG.2.2.16396.88960)** (2026) | Public preprint in applied economics and longitudinal cohort analysis. DOI: [10.13140/RG.2.2.16396.88960](https://doi.org/10.13140/RG.2.2.16396.88960). Not represented as peer-reviewed. |
| **[CART-TRACE: Reconstructing Hospital Care Trajectories Following CAR T-Cell Therapy](https://github.com/pskeffington/CART-TRACE/blob/main/THESIS.md)** | Research thesis and frozen synthetic methodological package; governed real-world validation is not established. |
| **[Computational Oncology: A Clinician–Scientist's Guide](https://github.com/pskeffington/pauls_notes/blob/main/oncology/README.md)** | Independent open textbook in development. Six chapters drafted; no final release or independent peer review. |

The publication form, research status, and verification record are distinct. A DOI or public source repository does not establish peer review or clinical validation.

## Research practice

**Research question → source and access review → documented representation → analysis and validation → interpretable outputs**

- **Provenance:** preserve source identity, transformations, analytic units, and versioned definitions.
- **Reproducibility:** document dependencies, executable procedures, expected results, and limitations.
- **Statistical reasoning:** connect methods to study design, assumptions, estimands, and uncertainty.
- **Engineering evidence:** distinguish source implementation, automated tests, host observation, hardware acceptance, and deployment.

The [research workflow](https://github.com/pskeffington/pauls_notes/blob/main/docs/research-workflow.md), [study protocol template](https://github.com/pskeffington/pauls_notes/blob/main/templates/study-protocol.md), and [analysis record template](https://github.com/pskeffington/pauls_notes/blob/main/templates/analysis-record.md) provide practical starting points.

<details>
<summary><strong>Methods, software, and instrumentation</strong></summary>

| Area | Working tools and methods |
| --- | --- |
| Biomedical analysis | R, Python, SQL, regression, survival methods, classification evaluation, scientific graphics |
| Machine learning | scikit-learn, PyTorch, TensorFlow/Keras, validation design and model comparison |
| Engineering | Rust, C, Java, JavaScript/TypeScript, Bash, GitHub Actions, Docker, Linux |
| Systems and data | SQLite, networking, GIS, SDR, GNSS, locally managed analytical workflows |
| Research communication | R Markdown, LaTeX, literature matrices, evidence-linked reports |

Additional open-source work: [Rust Radio](https://github.com/pskeffington/rust_radio) · [Nemesis](https://github.com/pskeffington/nemesis) · [Rust Best Practices](https://github.com/pskeffington/rust_bp)

</details>

## Academic record

[**Research portfolio**](https://www.skeffington.us/) · [**Academic CV (PDF)**](https://github.com/pskeffington/CV-Public-Facing/releases/latest/download/Paul_A_Skeffington_Academic_CV_Public.pdf) · [**Research-status report (PDF)**](https://github.com/pskeffington/CV-Public-Facing/releases/latest/download/Paul_A_Skeffington_Research_Status_Public.pdf) · [**All public repositories**](https://github.com/pskeffington?tab=repositories)

<sub>Source review: November 28, 2026. Project maturity is described from linked public documentation. No source build, synthetic demonstration, or public preprint is presented as independent clinical validation, production acceptance, or peer-reviewed publication.</sub>
