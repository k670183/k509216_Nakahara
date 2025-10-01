#!/bin/bash
sed -i -e 's/、/，/g' chapter/*.tex
sed -i -e 's/、/，/g' abst/*.tex
sed -i -e 's/、/，/g' *.tex
sed -i -e 's/。/．/g' chapter/*.tex
sed -i -e 's/。/．/g' abst/*.tex
sed -i -e 's/。/．/g' *.tex