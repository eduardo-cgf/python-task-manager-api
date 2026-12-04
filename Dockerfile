# Use an oficial Python runtime as a parent image
FROM python:3.12-slim

# Define the working directory in the container
WORKDIR /app

# Avoid writing .pyc files
ENV PYTHONDONTWRITEBYTECODE=1

# Show output in real time (no buffering)
ENV PYTHONUNBUFFERED=1

# Copy the requirements file into the container
COPY requirements.txt .

# Install the dependencies from the requirements file
RUN pip install --no-cache-dir -r requirements.txt

# Copy the current directory contents into the container at /app
COPY . .

# Export the port that the application will run on
EXPOSE 8000

# Start the application using uvicorn when the container starts
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
