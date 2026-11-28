FROM mambaorg/micromamba:latest
USER root
RUN micromamba install -y -n base -c conda-forge python=3.11 omniorbpy=4.3.5 \
    && micromamba clean -a -y
ENV PATH=/opt/conda/bin:$PATH \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/workspace/generated
WORKDIR /workspace
COPY model-service/requirements.txt requirements.txt
RUN python -m pip install --no-cache-dir -r requirements.txt
COPY contracts/model-service.idl contracts/model-service.idl
RUN mkdir -p generated && omniidl -bpython -Cgenerated contracts/model-service.idl
COPY model-service/src src
EXPOSE 2809
CMD ["python", "-m", "src.server"]
