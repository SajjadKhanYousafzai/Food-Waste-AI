# """
# Restaurant Food Waste Prediction – Streamlit Dashboard
# =======================================================
# Runs from project root:  streamlit run app/streamlit_app.py
# """
# from __future__ import annotations

# import sys
# from pathlib import Path

# PROJECT_ROOT = Path(__file__).resolve().parents[1]
# if str(PROJECT_ROOT) not in sys.path:
#     sys.path.insert(0, str(PROJECT_ROOT))

# import joblib
# import numpy as np
# import pandas as pd
# import streamlit as st
# import matplotlib.pyplot as plt
# import matplotlib
# matplotlib.use("Agg")
# import seaborn as sns

# # ── Paths ─────────────────────────────────────────────────────────────────────
# MODELS_DIR   = PROJECT_ROOT / "models"
# REPORTS_DIR  = PROJECT_ROOT / "reports"
# FIGURES_DIR  = REPORTS_DIR / "figures"
# DATA_DIR     = PROJECT_ROOT / "data" / "processed"

# # ── Page config ───────────────────────────────────────────────────────────────
# st.set_page_config(
#     page_title="🍽️ Food Waste Prediction",
#     page_icon="🍽️",
#     layout="wide",
#     initial_sidebar_state="expanded",
# )

# # ── Custom CSS ────────────────────────────────────────────────────────────────
# st.markdown("""
# <style>
# @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
# html, body, [class*="css"] { font-family: 'Inter', sans-serif; }

# /* Dark card look */
# .metric-card {
#     background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
#     border: 1px solid #334155;
#     border-radius: 12px;
#     padding: 18px 22px;
#     margin-bottom: 12px;
# }
# .metric-card h3 { color: #94a3b8; font-size: 13px; font-weight: 600;
#                    text-transform: uppercase; letter-spacing: 1px; margin: 0 0 6px; }
# .metric-card p  { color: #f1f5f9; font-size: 28px; font-weight: 700; margin: 0; }

# /* Badge */
# .badge { display:inline-block; padding: 3px 10px; border-radius: 20px;
#           font-size: 12px; font-weight: 600; }
# .badge-green  { background:#064e3b; color:#34d399; }
# .badge-blue   { background:#1e3a5f; color:#60a5fa; }
# .badge-purple { background:#3b1a6b; color:#c084fc; }
# .badge-orange { background:#78350f; color:#fbbf24; }

# /* Hero */
# .hero { background: linear-gradient(135deg,#7c3aed 0%,#2563eb 50%,#0891b2 100%);
#         border-radius:16px; padding: 32px 36px; margin-bottom: 24px; color:white; }
# .hero h1 { font-size: 2rem; font-weight: 700; margin:0 0 8px; }
# .hero p  { font-size: 1rem; opacity: 0.85; margin:0; }

# /* Sidebar */
# section[data-testid="stSidebar"] { background: #0f172a !important; }
# section[data-testid="stSidebar"] * { color: #e2e8f0 !important; }
# </style>
# """, unsafe_allow_html=True)


# # ── Loaders (cached) ──────────────────────────────────────────────────────────
# @st.cache_resource
# def load_models():
#     files = {
#         "Random Forest":    "random_forest.pkl",
#         "Gradient Boosting":"gradient_boosting.pkl",
#         "Decision Tree":    "decision_tree.pkl",
#         "Linear Regression":"linear_regression.pkl",
#     }
#     loaded = {}
#     for name, fname in files.items():
#         path = MODELS_DIR / fname
#         if path.exists():
#             loaded[name] = joblib.load(path)
#     return loaded


# @st.cache_resource
# def load_scaler():
#     p = MODELS_DIR / "scaler.pkl"
#     return joblib.load(p) if p.exists() else None


# @st.cache_resource
# def load_features():
#     p = MODELS_DIR / "selected_features.pkl"
#     return joblib.load(p) if p.exists() else []


# @st.cache_data
# def load_results():
#     p = REPORTS_DIR / "model_results.csv"
#     return pd.read_csv(p) if p.exists() else pd.DataFrame()


# @st.cache_data
# def load_cv_summary():
#     p = REPORTS_DIR / "time_series_cv_summary.csv"
#     return pd.read_csv(p) if p.exists() else pd.DataFrame()


# @st.cache_data
# def load_ablation():
#     p = REPORTS_DIR / "ablation_results.csv"
#     return pd.read_csv(p) if p.exists() else pd.DataFrame()


# @st.cache_data
# def load_split_meta():
#     import json
#     p = REPORTS_DIR / "chronological_split_summary.json"
#     if p.exists():
#         with open(p) as f:
#             return json.load(f)
#     return {}


# @st.cache_data(max_entries=1)
# def load_dataset_sample(n: int = 3000):
#     p = DATA_DIR / "eda_processed_dataset_gaussian.csv"
#     if not p.exists():
#         p = DATA_DIR / "eda_processed_dataset.csv"
#     if not p.exists():
#         return pd.DataFrame()
#     df = pd.read_csv(p, nrows=n)
#     if "date" in df.columns:
#         df["date"] = pd.to_datetime(df["date"], errors="coerce")
#     return df


# # ── Sidebar ───────────────────────────────────────────────────────────────────
# with st.sidebar:
#     st.markdown("## 🍽️ Food Waste ML")
#     st.markdown("---")
#     page = st.radio(
#         "Navigate",
#         ["🏠 Overview", "🔮 Predict", "📊 Model Comparison", "🔍 EDA & Insights", "📋 Reports"],
#         label_visibility="collapsed",
#     )
#     st.markdown("---")
#     st.markdown("**Models Available**")
#     models = load_models()
#     for m in ["Random Forest", "Gradient Boosting", "Decision Tree", "Linear Regression"]:
#         icon = "✅" if m in models else "❌"
#         st.markdown(f"{icon} {m}")
#     st.markdown("---")
#     st.caption("Restaurant Food Waste Management ML · v1.0")


# # ═══════════════════════════════════════════════════════════════════════════════
# # PAGE: Overview
# # ═══════════════════════════════════════════════════════════════════════════════
# if page == "🏠 Overview":
#     st.markdown("""
#     <div class="hero">
#         <h1>🍽️ Restaurant Food Waste Prediction</h1>
#         <p>Machine-learning system for predicting food waste in restaurant operations using
#            chronological training, Gaussian proxy targets, and 4 regression models.</p>
#     </div>
#     """, unsafe_allow_html=True)

#     results   = load_results()
#     split_meta = load_split_meta()

#     # KPI row
#     col1, col2, col3, col4 = st.columns(4)
#     with col1:
#         st.metric("🤖 Models Trained", len(models))
#     with col2:
#         best_r2 = results["R2 Score"].max() if not results.empty else 0
#         st.metric("🏆 Best R² Score", f"{best_r2:.4f}")
#     with col3:
#         training_records = split_meta.get("training_records", "—")
#         st.metric("📂 Training Records", f"{training_records:,}" if isinstance(training_records, int) else training_records)
#     with col4:
#         testing_records = split_meta.get("testing_records", "—")
#         st.metric("🧪 Testing Records", f"{testing_records:,}" if isinstance(testing_records, int) else testing_records)

#     st.markdown("---")
#     col_left, col_right = st.columns([3, 2])

#     with col_left:
#         st.subheader("📈 Model Performance")
#         if not results.empty:
#             styled = results.style.format(
#                 {"MAE": "{:.4f}", "RMSE": "{:.4f}", "R2 Score": "{:.4f}"}
#             ).background_gradient(subset=["R2 Score"], cmap="RdYlGn")
#             st.dataframe(styled, use_container_width=True)
#         else:
#             st.info("Run `python -m src.models.train` to generate results.")

#     with col_right:
#         st.subheader("⚙️ Split Metadata")
#         if split_meta:
#             for k, v in split_meta.items():
#                 st.markdown(f"**{k.replace('_', ' ').title()}:** `{v}`")
#         else:
#             st.info("No split metadata found.")

#     st.markdown("---")
#     st.subheader("🖼️ Training Figures")
#     fig_cols = st.columns(2)
#     figure_files = [
#         ("Model Comparison",    FIGURES_DIR / "model_comparison.png"),
#         ("Feature Importance",  FIGURES_DIR / "feature_importance.png"),
#         ("Actual vs Predicted", FIGURES_DIR / "actual_vs_predicted.png"),
#         ("Correlation Heatmap", FIGURES_DIR / "correlation_heatmap.png"),
#     ]
#     for i, (title, path) in enumerate(figure_files):
#         with fig_cols[i % 2]:
#             if path.exists():
#                 st.image(str(path), caption=title, use_container_width=True)
#             else:
#                 st.warning(f"Figure not found: {path.name}")


# # ═══════════════════════════════════════════════════════════════════════════════
# # PAGE: Predict
# # ═══════════════════════════════════════════════════════════════════════════════
# elif page == "🔮 Predict":
#     st.title("🔮 Make a Prediction")
#     st.markdown("Enter feature values to predict the expected food waste (kg) for a restaurant shift.")

#     features = load_features()
#     scaler   = load_scaler()

#     if not features:
#         st.error("No selected_features.pkl found. Please train the models first.")
#         st.stop()
#     if not models:
#         st.error("No trained models found in /models/. Please train first.")
#         st.stop()

#     model_name = st.selectbox("Choose a model", list(models.keys()))

#     st.markdown("### 📝 Input Features")

#     # Sensible defaults
#     defaults = {
#         "year": 2024, "month": 6, "week": 24, "day_of_week": 2,
#         "restaurant_id": 55, "city_code": 4, "region_code": 56,
#         "center_type": 1, "op_area": 4.0, "unique_meals": 5,
#         "dominant_category": 1, "dominant_cuisine": 1,
#         "avg_checkout_price": 150.0, "avg_base_price": 130.0,
#         "emailer_promo_rate": 0.3, "homepage_feature_rate": 0.2,
#         "is_weekend": 0, "is_holiday": 0, "temperature_c": 28.0,
#     }

#     input_values = {}
#     cols = st.columns(3)
#     for i, feat in enumerate(features):
#         col = cols[i % 3]
#         default = defaults.get(feat, 0.0)
#         if feat in ("is_weekend", "is_holiday", "center_type"):
#             input_values[feat] = col.selectbox(feat, [0, 1], index=int(default), key=feat)
#         elif isinstance(default, int):
#             input_values[feat] = col.number_input(feat, value=int(default), step=1, key=feat)
#         else:
#             input_values[feat] = col.number_input(feat, value=float(default), key=feat)

#     if st.button("🚀 Predict Food Waste", type="primary", use_container_width=True):
#         model = models[model_name]
#         row   = pd.DataFrame([input_values])[features]
#         if model_name == "Linear Regression" and scaler is not None:
#             row_scaled = scaler.transform(row)
#             pred = model.predict(row_scaled)[0]
#         else:
#             pred = model.predict(row)[0]

#         col_r1, col_r2 = st.columns([1, 2])
#         with col_r1:
#             st.metric("🗑️ Predicted Food Waste", f"{pred:.2f} kg")
#         with col_r2:
#             assessment = (
#                 "🟢 Low waste – great efficiency!"  if pred < 10 else
#                 "🟡 Moderate waste – monitor closely" if pred < 20 else
#                 "🔴 High waste – intervention needed!"
#             )
#             st.info(f"**Assessment:** {assessment}")

#         # Show bar chart of all models
#         st.markdown("#### 🔬 All Model Predictions")
#         all_preds = {}
#         for mname, mobj in models.items():
#             if mname == "Linear Regression" and scaler is not None:
#                 all_preds[mname] = mobj.predict(scaler.transform(row))[0]
#             else:
#                 all_preds[mname] = mobj.predict(row)[0]

#         fig, ax = plt.subplots(figsize=(8, 3))
#         colors = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b"]
#         bars = ax.barh(list(all_preds.keys()), list(all_preds.values()), color=colors)
#         ax.set_xlabel("Predicted Food Waste (kg)")
#         ax.set_title("Comparison Across All Models")
#         ax.bar_label(bars, fmt="%.2f", padding=5)
#         ax.set_facecolor("#0f172a")
#         fig.patch.set_facecolor("#1e293b")
#         ax.tick_params(colors="white")
#         ax.xaxis.label.set_color("white")
#         ax.title.set_color("white")
#         for spine in ax.spines.values():
#             spine.set_edgecolor("#334155")
#         st.pyplot(fig)
#         plt.close(fig)


# # ═══════════════════════════════════════════════════════════════════════════════
# # PAGE: Model Comparison
# # ═══════════════════════════════════════════════════════════════════════════════
# elif page == "📊 Model Comparison":
#     st.title("📊 Model Comparison")

#     results    = load_results()
#     cv_summary = load_cv_summary()
#     ablation   = load_ablation()

#     tab1, tab2, tab3 = st.tabs(["🏆 Hold-out Results", "🔄 CV Summary", "🧪 Ablation Study"])

#     with tab1:
#         if not results.empty:
#             st.dataframe(results.style.format(
#                 {"MAE": "{:.4f}", "RMSE": "{:.4f}", "R2 Score": "{:.4f}"}
#             ).background_gradient(subset=["R2 Score"], cmap="RdYlGn"), use_container_width=True)

#             fig, axes = plt.subplots(1, 3, figsize=(14, 4))
#             metrics   = ["MAE", "RMSE", "R2 Score"]
#             palettes  = ["Blues_r", "Purples_r", "Greens_r"]
#             for ax, metric, pal in zip(axes, metrics, palettes):
#                 data_sorted = results.sort_values(metric, ascending=(metric != "R2 Score"))
#                 sns.barplot(data=data_sorted, x=metric, y="Model", palette=pal, ax=ax)
#                 ax.set_title(metric, fontweight="bold")
#                 ax.set_xlabel("")
#             fig.suptitle("Final Hold-out Metrics Across Models", fontweight="bold", fontsize=13)
#             fig.tight_layout()
#             st.pyplot(fig)
#             plt.close(fig)
#         else:
#             st.info("No model_results.csv found.")

#     with tab2:
#         if not cv_summary.empty:
#             st.dataframe(cv_summary.style.format(precision=4), use_container_width=True)

#             fig, ax = plt.subplots(figsize=(10, 4))
#             x = np.arange(len(cv_summary))
#             width = 0.35
#             ax.bar(x - width/2, cv_summary["Mean R2"], width, label="Mean R²", color="#6366f1", yerr=cv_summary.get("Std R2", None), capsize=4)
#             ax.set_xticks(x)
#             ax.set_xticklabels(cv_summary["Model"], rotation=15)
#             ax.set_ylabel("Mean R²")
#             ax.set_title("5-Fold Time-Series CV — Mean R² per Model")
#             ax.legend()
#             fig.tight_layout()
#             st.pyplot(fig)
#             plt.close(fig)
#         else:
#             st.info("No CV summary found.")

#     with tab3:
#         if not ablation.empty:
#             st.dataframe(ablation.style.format(precision=4), use_container_width=True)
#             st.markdown("""
#             **Ablation Configurations:**
#             - **Config 1**: Realistic features **+ leakage** (food_prepared_kg, food_sold_kg, num_orders)
#             - **Config 2**: Realistic features + num_orders only
#             - **Config 3**: **Realistic features only** (no leakage) ← our production model
#             """)
#         else:
#             st.info("No ablation_results.csv found.")


# # ═══════════════════════════════════════════════════════════════════════════════
# # PAGE: EDA & Insights
# # ═══════════════════════════════════════════════════════════════════════════════
# elif page == "🔍 EDA & Insights":
#     st.title("🔍 Exploratory Data Analysis")

#     df = load_dataset_sample(3000)
#     if df.empty:
#         st.error("No processed dataset found. Please run the data pipeline first.")
#         st.stop()

#     st.markdown(f"**Dataset sample:** {len(df):,} rows × {len(df.columns)} columns")

#     tab1, tab2, tab3, tab4 = st.tabs(["📋 Data Overview", "📈 Distributions", "🗓️ Time Series", "🌡️ Correlations"])

#     numeric_cols = df.select_dtypes(include="number").columns.tolist()

#     with tab1:
#         st.dataframe(df.head(50), use_container_width=True)
#         st.markdown("**Descriptive Statistics**")
#         st.dataframe(df[numeric_cols].describe().style.format(precision=3), use_container_width=True)

#     with tab2:
#         col_pick = st.selectbox("Feature to plot", numeric_cols, index=numeric_cols.index("food_waste_kg") if "food_waste_kg" in numeric_cols else 0)
#         fig, axes = plt.subplots(1, 2, figsize=(12, 4))
#         axes[0].hist(df[col_pick].dropna(), bins=50, color="#6366f1", edgecolor="white", linewidth=0.3)
#         axes[0].set_title(f"Distribution: {col_pick}")
#         axes[0].set_xlabel(col_pick)
#         axes[0].set_ylabel("Count")
#         axes[1].boxplot(df[col_pick].dropna(), vert=True, patch_artist=True,
#                         boxprops=dict(facecolor="#6366f1", color="white"),
#                         medianprops=dict(color="#f59e0b", linewidth=2))
#         axes[1].set_title(f"Boxplot: {col_pick}")
#         axes[1].set_ylabel(col_pick)
#         fig.tight_layout()
#         st.pyplot(fig)
#         plt.close(fig)

#     with tab3:
#         if "date" in df.columns and "food_waste_kg" in df.columns:
#             ts = df.groupby("date")["food_waste_kg"].mean().reset_index()
#             fig, ax = plt.subplots(figsize=(12, 4))
#             ax.plot(ts["date"], ts["food_waste_kg"], color="#6366f1", linewidth=1.2, alpha=0.85)
#             ax.fill_between(ts["date"], ts["food_waste_kg"], alpha=0.15, color="#6366f1")
#             ax.set_title("Average Daily Food Waste (kg) Over Time")
#             ax.set_xlabel("Date")
#             ax.set_ylabel("Avg Food Waste (kg)")
#             fig.tight_layout()
#             st.pyplot(fig)
#             plt.close(fig)

#             # Monthly box plot
#             if "month" in df.columns:
#                 fig2, ax2 = plt.subplots(figsize=(12, 4))
#                 months = sorted(df["month"].dropna().unique())
#                 data_by_month = [df[df["month"] == m]["food_waste_kg"].dropna().values for m in months]
#                 ax2.boxplot(data_by_month, labels=[int(m) for m in months], patch_artist=True,
#                              boxprops=dict(facecolor="#0ea5e9", alpha=0.7))
#                 ax2.set_title("Food Waste Distribution by Month")
#                 ax2.set_xlabel("Month")
#                 ax2.set_ylabel("Food Waste (kg)")
#                 fig2.tight_layout()
#                 st.pyplot(fig2)
#                 plt.close(fig2)
#         else:
#             st.info("Date column not available in this sample.")

#     with tab4:
#         features = load_features()
#         corr_cols = [c for c in features + ["food_waste_kg"] if c in df.columns]
#         if corr_cols:
#             corr_matrix = df[corr_cols].corr()
#             fig, ax = plt.subplots(figsize=(10, 8))
#             sns.heatmap(corr_matrix, cmap="vlag", center=0, vmin=-1, vmax=1,
#                         annot=True, fmt=".2f", annot_kws={"size": 7},
#                         ax=ax, cbar_kws={"shrink": 0.8})
#             ax.set_title("Feature Correlation Matrix")
#             ax.tick_params(axis="x", labelrotation=60, labelsize=7)
#             ax.tick_params(axis="y", labelsize=7)
#             fig.tight_layout()
#             st.pyplot(fig)
#             plt.close(fig)


# # ═══════════════════════════════════════════════════════════════════════════════
# # PAGE: Reports
# # ═══════════════════════════════════════════════════════════════════════════════
# elif page == "📋 Reports":
#     st.title("📋 Reports & Artifacts")

#     report_files = {
#         "Model Results":           REPORTS_DIR / "model_results.csv",
#         "CV Fold Results":         REPORTS_DIR / "time_series_cv_fold_results.csv",
#         "CV Summary":              REPORTS_DIR / "time_series_cv_summary.csv",
#         "Ablation Results":        REPORTS_DIR / "ablation_results.csv",
#         "Split Summary (JSON)":    REPORTS_DIR / "chronological_split_summary.json",
#         "Target Construction Meta":REPORTS_DIR / "target_construction_metadata.json",
#     }

#     for title, path in report_files.items():
#         with st.expander(f"📄 {title}"):
#             if path.exists():
#                 if path.suffix == ".csv":
#                     df_r = pd.read_csv(path)
#                     st.dataframe(df_r.style.format(precision=4), use_container_width=True)
#                 elif path.suffix == ".json":
#                     import json
#                     with open(path) as f:
#                         data = json.load(f)
#                     st.json(data)
#             else:
#                 st.warning(f"File not found: {path.name}")

#     st.markdown("---")
#     st.subheader("🖼️ All Figures")
#     if FIGURES_DIR.exists():
#         pngs = list(FIGURES_DIR.glob("*.png"))
#         if pngs:
#             cols = st.columns(2)
#             for i, png in enumerate(pngs):
#                 cols[i % 2].image(str(png), caption=png.stem.replace("_", " ").title(), use_container_width=True)
#         else:
#             st.info("No figures found.")
#     else:
#         st.info("Figures directory not found.")
