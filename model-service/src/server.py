import functools
import logging
import sys

import omniORB
import psycopg
from omniORB import CORBA

omniORB.nativeCharCodeSet("UTF-8")

from .config import load_config
from .llm_client import NvidiaNimClient
from .repository import ChatRepository
from .servant import SERVICE_KEY, ChatServant
from .service import ChatService


def main() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
        stream=sys.stdout,
        force=True,
    )
    config = load_config()
    connect = functools.partial(psycopg.connect, **config.database.connect_kwargs())
    repository = ChatRepository(connect)
    llm_client = NvidiaNimClient(
        api_key=config.nim_api_key,
        model=config.nim_model,
        base_url=config.nim_base_url,
        timeout_seconds=config.llm_timeout_seconds,
    )
    service = ChatService(
        repository, llm_client, config.system_prompt, config.title_prompt
    )

    orb_arguments = [
        sys.argv[0],
        "-ORBendPoint",
        f"giop:tcp:{config.corba_host}:{config.corba_port}",
    ]
    orb = CORBA.ORB_init(orb_arguments, CORBA.ORB_ID)
    poa = orb.resolve_initial_references("omniINSPOA")
    poa.activate_object_with_id(SERVICE_KEY, ChatServant(service))
    poa._get_the_POAManager().activate()

    print(
        f"Model Service prêt : corbaloc:iiop:{config.corba_host}:{config.corba_port}/ModelService",
        flush=True,
    )
    orb.run()


if __name__ == "__main__":
    main()
