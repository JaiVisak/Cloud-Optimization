from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
import numpy as np
from sklearn.linear_model import LinearRegression

app = FastAPI(title="AI Cloud Optimization Engine", version="1.0.0")

# Enable CORS for communication from Node.js server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ForecastRequest(BaseModel):
    history: List[float]  # Historical costs or CPU values
    days_to_predict: int = 30

class ResourceTelemetry(BaseModel):
    resource_id: str
    resource_name: str
    resource_type: str  # VM, Container, Storage, Network
    provider: str  # AWS, Azure, GCP
    instance_type: str
    cpu_usage_history: List[float]
    ram_usage_history: List[float]
    cost_per_hour: float

@app.get("/")
def read_root():
    return {"status": "online", "service": "AI Cloud Optimization Engine"}

@app.post("/predict")
def predict_trend(data: ForecastRequest):
    """
    Predicts future data trends (costs, CPU usage) using linear regression.
    """
    history = data.history
    if not history:
        raise HTTPException(status_code=400, detail="History cannot be empty.")
    
    if len(history) < 2:
        # Not enough points for linear regression, repeat the last value
        prediction = [history[-1]] * data.days_to_predict
        return {"predictions": prediction, "slope": 0.0}

    # Prepare features (indices) and targets (values)
    X = np.array(range(len(history))).reshape(-1, 1)
    y = np.array(history)

    # Train linear regression model
    model = LinearRegression()
    model.fit(X, y)

    # Forecast future steps
    future_X = np.array(range(len(history), len(history) + data.days_to_predict)).reshape(-1, 1)
    predictions = model.predict(future_X).tolist()
    
    # Ensure no negative costs/utilization values
    predictions = [max(0.0, float(round(p, 2))) for p in predictions]

    # Calculate slope (rate of growth/decay)
    slope = float(model.coef_[0])

    return {
        "predictions": predictions,
        "slope": slope,
        "forecast_period_days": data.days_to_predict
    }

@app.post("/recommend")
def generate_recommendation(telemetry: ResourceTelemetry):
    """
    Analyze resource utilization telemetry and provide right-sizing or savings recommendations.
    """
    if not telemetry.cpu_usage_history or not telemetry.ram_usage_history:
        raise HTTPException(status_code=400, detail="CPU and RAM telemetry history required.")

    avg_cpu = float(np.mean(telemetry.cpu_usage_history))
    avg_ram = float(np.mean(telemetry.ram_usage_history))
    
    # Current monthly cost estimate (730 hours in a month)
    monthly_cost = telemetry.cost_per_hour * 730
    
    category = "Right-sizing"
    impact = "Low"
    recommended_spec = telemetry.instance_type
    estimated_savings = 0.0
    details = "Resource is running within optimal performance bounds."
    
    # Simple rule-based heuristics engine
    if telemetry.resource_type == "VM":
        if avg_cpu < 5.0 and avg_ram < 10.0:
            # Idle instance detection
            category = "Idle Detection"
            impact = "High"
            recommended_spec = "Terminate / Stop"
            estimated_savings = monthly_cost
            details = f"Average CPU ({avg_cpu:.1f}%) and RAM ({avg_ram:.1f}%) are extremely low over the monitoring period. Recommend stopping or terminating the instance to stop costs."
        elif avg_cpu < 15.0 and avg_ram < 30.0:
            # Downsize recommendation
            category = "Right-sizing"
            impact = "Medium"
            # Parse provider-specific instance sizing downgrades
            if telemetry.provider == "AWS":
                recommended_spec = "t3.micro" if "micro" not in telemetry.instance_type else "t3.nano"
            elif telemetry.provider == "Azure":
                recommended_spec = "Standard_B1s"
            else:
                recommended_spec = "f1-micro"
                
            estimated_savings = monthly_cost * 0.50
            details = f"Average CPU load is {avg_cpu:.1f}% and RAM is {avg_ram:.1f}%. The instance is over-provisioned. Downgrading to {recommended_spec} will save approximately 50% of monthly cost."
        elif avg_cpu > 80.0 or avg_ram > 85.0:
            # Scale up recommendation
            category = "Right-sizing"
            impact = "High"
            # Upgrade recommendation
            if telemetry.provider == "AWS":
                recommended_spec = "t3.xlarge" if "medium" in telemetry.instance_type or "large" in telemetry.instance_type else "t3.large"
            elif telemetry.provider == "Azure":
                recommended_spec = "Standard_D4s_v5"
            else:
                recommended_spec = "e2-standard-4"
                
            estimated_savings = -monthly_cost * 0.40  # Negative savings (extra cost)
            details = f"Average CPU usage is {avg_cpu:.1f}% and RAM usage is {avg_ram:.1f}%. The instance is experiencing resource bottleneck. Recommend upgrading to {recommended_spec} to ensure system stability."
            
    elif telemetry.resource_type == "Container":
        if avg_cpu < 10.0 and avg_ram < 20.0:
            category = "Right-sizing"
            impact = "Medium"
            recommended_spec = "0.25 vCPU / 0.5 GB RAM"
            estimated_savings = monthly_cost * 0.40
            details = f"Container averages low CPU ({avg_cpu:.1f}%) and RAM ({avg_ram:.1f}%). Adjust CPU limits down to save costs."
            
    elif telemetry.resource_type == "Storage":
        # Check disk size/utilization if we can, else default
        # For simplicity, if we detect storage that hasn't written/read in a while, suggest standard vs provisioned SSD
        if avg_cpu < 1.0: # Simulating disk activity via cpu metric for mock
            category = "Idle Detection"
            impact = "High"
            recommended_spec = "Cold HDD / Archive"
            estimated_savings = monthly_cost * 0.70
            details = "No write/read activity detected in the last 7 days. Recommend moving volume to archive storage."

    # Return structured recommendation response
    return {
        "resource_id": telemetry.resource_id,
        "category": category,
        "impact": impact,
        "current_spec": telemetry.instance_type,
        "recommended_spec": recommended_spec,
        "estimated_savings": max(0.0, float(round(estimated_savings, 2))),
        "details": details
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
