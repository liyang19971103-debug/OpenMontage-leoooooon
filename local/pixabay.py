"""Build official Pixabay Music or Sound Effects search links."""
import argparse
from urllib.parse import quote
import webbrowser


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=["music", "sound-effects"])
    parser.add_argument("query", help="Search words, for example 'soft whoosh'")
    parser.add_argument("--open", action="store_true", help="Open the results in the default browser")
    args = parser.parse_args()

    slug = quote("-".join(args.query.split()), safe="")
    if not slug:
        parser.error("Provide a search term")
    url = f"https://pixabay.com/{args.kind}/search/{slug}/"
    print(url)
    if args.open and not webbrowser.open(url):
        raise SystemExit("Unable to open the browser. Open the printed link.")


if __name__ == "__main__":
    main()
