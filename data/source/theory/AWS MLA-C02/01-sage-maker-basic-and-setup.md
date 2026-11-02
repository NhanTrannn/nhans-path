---
tags: [sagemaker, setup, basic]
---


# SageMaker: Basic & Setup

## Theory

### What is Amazon SageMaker
 - SageMaker is a service for ML Engineers and Data scientists.
 
 - Building, training and deploying ML models.
 
 - No need to manage backend infrastructure

=> Everything that is part of the **machine learning lifecycle** in a managed environment ready for production.

### Application of Amazon SageMaker
- For example, your company wishes to predict customer intake using data on behavior, purchase history, website activity, and demographics.

- To build the model, you will, typically need to manually handle several steps

```flow
1. Clean, transform and process data using Python or R language.
2. Choose a framework and write the code.
3. Evaluate the model and set up infrastructure for deployment.
4. Monitor and maintain the model.
```


### Building ML Models with SagemMaker
- With SageMaker, all of these steps are fully automated, making the process cohesive and efficient.
- SageMaker enables your company to:

```flow
Prepare the data
Build and Train
Evaluate the model
Deploy the model
Monitor model
```
### SageMaker Notebooks
- Fully maanged **Jupyter noteboooks** for **ML tasks**.
- Amazon SageMaker manages all infrastructure for Jupyter notebooks, including servers, environment setup, and software installation.

**<u>Key Features</u>**

**On-Demand Instances** => Launch notebook instances on-demand with various instance types.

**Persitent Storage** => Automatic saving of notebooks and data.

**Pre-installed Libraries** => Popular ML like TensorFlow, Pytorch, Scikit-learn.

**Built-in Collaboration** => Share notebooks for easy collaboration.
